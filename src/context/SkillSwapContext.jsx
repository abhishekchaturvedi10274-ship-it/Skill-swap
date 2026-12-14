import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { createInitialData } from '../data/seedData.js';
import {
  getMemberBalance,
  getMemberWalletStats,
  bookSession,
  cancelSession,
  completeSession,
  rateSession,
  createSkillOffer,
} from '../utils/skillSwapEngine.js';

const STORAGE_KEY = 'skillswap_platform_state_v1';

const SkillSwapContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.offers) &&
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.transactions) &&
        Array.isArray(parsed.ratings)
      ) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to parse SkillSwap localStorage state, restoring defaults.', err);
  }
  return createInitialData(Date.now());
}

export function SkillSwapProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [toasts, setToasts] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist SkillSwap state to localStorage:', err);
    }
  }, [state]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({ type = 'info', title, message }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      setRecentAlerts((prev) => [
        { id, type, title, message, createdAt: new Date().toISOString() },
        ...prev.slice(0, 14),
      ]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const currentMember =
    state.members.find((m) => m.id === state.currentMemberId) || state.members[0];

  const currentWallet = getMemberWalletStats(state, currentMember.id);

  const switchMember = useCallback(
    (memberId) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      setState((prev) => ({ ...prev, currentMemberId: memberId }));
      const bal = getMemberBalance(state, memberId);
      notify({
        type: 'info',
        title: `Switched to ${target.name}`,
        message: `Current wallet balance: ${bal} credits.`,
      });
    },
    [state, notify]
  );

  const bookSessionAction = useCallback(
    ({ offerId, slotId }) => {
      const result = bookSession(
        state,
        { learnerId: currentMember.id, offerId, slotId },
        Date.now()
      );
      if (!result.ok) {
        notify({ type: 'error', title: 'Booking Blocked', message: result.error });
        return result;
      }
      setState(result.state);
      notify({
        type: 'success',
        title: `Session Booked (${result.booking.id})`,
        message: `Deducted ${result.booking.credits} credits for "${result.booking.skillTitle}".`,
      });
      return result;
    },
    [state, currentMember.id, notify]
  );

  const cancelSessionAction = useCallback(
    (bookingId) => {
      const result = cancelSession(
        state,
        { bookingId, actorId: currentMember.id },
        Date.now()
      );
      if (!result.ok) {
        notify({ type: 'error', title: 'Cancellation Blocked', message: result.error });
        return result;
      }
      setState(result.state);
      notify({
        type: 'success',
        title: 'Session Cancelled',
        message: `Slot released. ${result.refundAmount} credit(s) (${result.refundRate}%) refunded to your wallet.`,
      });
      return result;
    },
    [state, currentMember.id, notify]
  );

  const completeSessionAction = useCallback(
    (bookingId) => {
      const result = completeSession(
        state,
        { bookingId, mentorId: currentMember.id },
        Date.now()
      );
      if (!result.ok) {
        notify({ type: 'error', title: 'Completion Blocked', message: result.error });
        return result;
      }
      setState(result.state);
      notify({
        type: 'success',
        title: 'Session Completed',
        message: `You earned +${result.earnedCredits} credits in your Credit Wallet!`,
      });
      return result;
    },
    [state, currentMember.id, notify]
  );

  const rateSessionAction = useCallback(
    ({ bookingId, score, comment }) => {
      const result = rateSession(
        state,
        { bookingId, learnerId: currentMember.id, score, comment },
        Date.now()
      );
      if (!result.ok) {
        notify({ type: 'error', title: 'Rating Blocked', message: result.error });
        return result;
      }
      setState(result.state);
      notify({
        type: 'success',
        title: 'Rating Submitted',
        message: `Thank you for rating this session ${score}/5 stars.`,
      });
      return result;
    },
    [state, currentMember.id, notify]
  );

  const createOfferAction = useCallback(
    (offerPayload) => {
      const result = createSkillOffer(
        state,
        { ...offerPayload, mentorId: currentMember.id },
        Date.now()
      );
      if (!result.ok) {
        notify({ type: 'error', title: 'Offer Rejected', message: result.error });
        return result;
      }
      setState(result.state);
      notify({
        type: 'success',
        title: 'Skill Offer Published',
        message: `"${result.offer.title}" is now live in the Skill Marketplace.`,
      });
      return result;
    },
    [state, currentMember.id, notify]
  );

  const resetDemoDataAction = useCallback(() => {
    const fresh = createInitialData(Date.now());
    setState(fresh);
    notify({
      type: 'info',
      title: 'Demo Data Reset',
      message: 'All wallets, offers, bookings, and ratings have been restored to initial defaults.',
    });
  }, [notify]);

  const value = {
    state,
    currentMember,
    currentWallet,
    toasts,
    recentAlerts,
    dismissToast,
    notify,
    switchMember,
    bookSessionAction,
    cancelSessionAction,
    completeSessionAction,
    rateSessionAction,
    createOfferAction,
    resetDemoDataAction,
  };

  return <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>;
}

export function useSkillSwap() {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) {
    throw new Error('useSkillSwap must be used within a SkillSwapProvider');
  }
  return ctx;
}
