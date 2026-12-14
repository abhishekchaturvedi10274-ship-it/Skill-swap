/**
 * Pure business logic engine for SkillSwap.
 * Keeps wallet balances, ledger entries, bookings, slots, cancellations,
 * completions, and ratings strictly consistent.
 */

import { STARTING_CREDITS, SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData.js';

export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

/**
 * Computes a member's current wallet balance strictly from STARTING_CREDITS + ledger entries.
 * This guarantees the wallet balance and transaction history can never disagree.
 */
export function getMemberBalance(state, memberId) {
  const memberTxs = state.transactions.filter((tx) => tx.memberId === memberId);
  return memberTxs.reduce((sum, tx) => sum + tx.amount, STARTING_CREDITS);
}

/**
 * Returns full wallet statistics and sorted transaction history (newest first).
 */
export function getMemberWalletStats(state, memberId) {
  const memberTxs = state.transactions
    .filter((tx) => tx.memberId === memberId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;

  for (const tx of memberTxs) {
    if (tx.type === 'Earning') totalEarned += tx.amount;
    if (tx.type === 'Booking') totalSpent += Math.abs(tx.amount);
    if (tx.type === 'Refund') totalRefunded += tx.amount;
  }

  const balance = getMemberBalance(state, memberId);

  return {
    startingCredits: STARTING_CREDITS,
    balance,
    totalEarned,
    totalSpent,
    totalRefunded,
    netSpent: Math.max(0, totalSpent - totalRefunded),
    transactions: memberTxs,
  };
}

/**
 * Computes live stats for a skill offer (average rating, rating count, available future slots).
 */
export function getOfferStats(state, offerId, nowMs = Date.now()) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return {
      averageRating: 0,
      ratingCount: 0,
      availableSlots: [],
      availableSlotCount: 0,
      isFullyBooked: true,
    };
  }

  const offerRatings = state.ratings.filter((r) => r.offerId === offerId);
  const ratingCount = offerRatings.length;
  const averageRating =
    ratingCount > 0
      ? Number((offerRatings.reduce((acc, r) => acc + r.score, 0) / ratingCount).toFixed(1))
      : 0;

  const availableSlots = offer.slots
    .filter((slot) => !slot.isBooked && new Date(slot.startTime).getTime() > nowMs)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  return {
    averageRating,
    ratingCount,
    availableSlots,
    availableSlotCount: availableSlots.length,
    isFullyBooked: availableSlots.length === 0,
  };
}

/**
 * Validates whether a learner can book a given offer & slot.
 */
export function validateBooking(state, { learnerId, offerId, slotId }, nowMs = Date.now()) {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected member was not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Selected skill offer does not exist.' };
  }

  if (offer.mentorId === learnerId) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Please select a valid time slot.' };
  }

  if (slot.isBooked) {
    return { ok: false, error: 'This time slot is already booked by another learner.' };
  }

  const slotStartMs = new Date(slot.startTime).getTime();
  const slotEndMs = new Date(slot.endTime).getTime();
  if (slotStartMs <= nowMs) {
    return { ok: false, error: 'Cannot book a time slot in the past.' };
  }

  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. This session costs ${offer.creditCost} credits, but you only have ${balance}.`,
    };
  }

  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );

  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Active booking limit reached. You can have at most ${MAX_ACTIVE_BOOKINGS} active booked sessions at a time.`,
    };
  }

  const overlappingBooking = activeBookings.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = new Date(b.endTime).getTime();
    return slotStartMs < bEnd && bStart < slotEndMs;
  });

  if (overlappingBooking) {
    return {
      ok: false,
      error: `Time overlap detected with your active session "${overlappingBooking.skillTitle}" (${overlappingBooking.id}).`,
    };
  }

  return { ok: true, offer, slot, learner };
}

/**
 * Books a session, deducts credits from learner immediately, and marks slot as taken.
 * Credits are NOT transferred to mentor until completion.
 */
export function bookSession(state, { learnerId, offerId, slotId }, nowMs = Date.now()) {
  const check = validateBooking(state, { learnerId, offerId, slotId }, nowMs);
  if (!check.ok) {
    return { ok: false, error: check.error, state };
  }

  const { offer, slot } = check;
  const bookingId = `SS-${state.nextBookingSeq}`;
  const nowIso = new Date(nowMs).toISOString();

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    learnerId,
    mentorId: offer.mentorId,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: offer.duration,
    credits: offer.creditCost,
    status: 'Booked',
    createdAt: nowIso,
    completedAt: null,
  };

  const currentBalance = getMemberBalance(state, learnerId);
  const newBalance = currentBalance - offer.creditCost;

  const newTx = {
    id: `tx-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    memberId: learnerId,
    type: 'Booking',
    amount: -offer.creditCost,
    balanceAfter: newBalance,
    relatedSessionId: bookingId,
    description: offer.title,
    createdAt: nowIso,
  };

  const nextOffers = state.offers.map((o) => {
    if (o.id !== offer.id) return o;
    return {
      ...o,
      slots: o.slots.map((s) =>
        s.id === slot.id ? { ...s, isBooked: true, bookingId } : s
      ),
    };
  });

  const nextState = {
    ...state,
    offers: nextOffers,
    bookings: [newBooking, ...state.bookings],
    transactions: [...state.transactions, newTx],
    nextBookingSeq: state.nextBookingSeq + 1,
  };

  return { ok: true, booking: newBooking, state: nextState };
}

/**
 * Calculates refund rules:
 * - >= 2 hours before start: 100% refund
 * - < 2 hours before start: 50% refund, rounded down
 */
export function calculateCancellationRefund(booking, nowMs = Date.now()) {
  const startMs = new Date(booking.startTime).getTime();
  const diffMs = startMs - nowMs;
  const hoursUntilStart = diffMs / (60 * 60 * 1000);

  if (diffMs >= TWO_HOURS_MS) {
    return {
      refundAmount: booking.credits,
      refundRate: 100,
      hoursUntilStart,
    };
  }

  return {
    refundAmount: Math.floor(booking.credits * 0.5),
    refundRate: 50,
    hoursUntilStart,
  };
}

/**
 * Cancels a Booked session, releases the slot, and records a Refund ledger entry.
 */
export function cancelSession(state, { bookingId, actorId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }

  if (actorId && booking.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.', state };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot cancel a session that is already ${booking.status}.`,
      state,
    };
  }

  const { refundAmount, refundRate } = calculateCancellationRefund(booking, nowMs);
  const currentBalance = getMemberBalance(state, booking.learnerId);
  const newBalance = currentBalance + refundAmount;
  const nowIso = new Date(nowMs).toISOString();

  const refundTx = {
    id: `tx-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    memberId: booking.learnerId,
    type: 'Refund',
    amount: refundAmount,
    balanceAfter: newBalance,
    relatedSessionId: booking.id,
    description: `${refundRate}% cancellation refund: ${booking.skillTitle}`,
    createdAt: nowIso,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, status: 'Cancelled', cancelledAt: nowIso } : b
  );

  const nextOffers = state.offers.map((o) => {
    if (o.id !== booking.offerId) return o;
    return {
      ...o,
      slots: o.slots.map((s) =>
        s.id === booking.slotId ? { ...s, isBooked: false, bookingId: null } : s
      ),
    };
  });

  const nextState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
    transactions: [...state.transactions, refundTx],
  };

  return { ok: true, refundAmount, refundRate, state: nextState };
}

/**
 * Mentor marks a Booked session as Completed (only allowed at or after start time).
 * Adds credits to mentor wallet and creates an Earning ledger entry.
 */
export function completeSession(state, { bookingId, mentorId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }

  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the assigned mentor can complete this session.', state };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'A cancelled session can never be marked completed.', state };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session is already marked completed.', state };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (nowMs < startMs) {
    return {
      ok: false,
      error: 'Cannot complete a session before its scheduled start time.',
      state,
    };
  }

  const currentMentorBalance = getMemberBalance(state, mentorId);
  const newBalance = currentMentorBalance + booking.credits;
  const nowIso = new Date(nowMs).toISOString();

  const earningTx = {
    id: `tx-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    memberId: mentorId,
    type: 'Earning',
    amount: booking.credits,
    balanceAfter: newBalance,
    relatedSessionId: booking.id,
    description: `Completed mentoring: ${booking.skillTitle}`,
    createdAt: nowIso,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, status: 'Completed', completedAt: nowIso } : b
  );

  const nextState = {
    ...state,
    bookings: nextBookings,
    transactions: [...state.transactions, earningTx],
  };

  return { ok: true, earnedCredits: booking.credits, state: nextState };
}

/**
 * Learner rates a Completed session once (1 to 5 stars).
 */
export function rateSession(state, { bookingId, learnerId, score, comment = '' }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner who attended this session can rate it.', state };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'You can only rate a session after it is Completed.', state };
  }

  const existingRating = state.ratings.find((r) => r.bookingId === bookingId);
  if (existingRating) {
    return { ok: false, error: 'You have already rated this session.', state };
  }

  const numericScore = Number(score);
  if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) {
    return { ok: false, error: 'Rating must be a whole number between 1 and 5.', state };
  }

  const newRating = {
    id: `rat-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    bookingId,
    offerId: booking.offerId,
    learnerId,
    mentorId: booking.mentorId,
    score: numericScore,
    comment: comment.trim(),
    createdAt: new Date(nowMs).toISOString(),
  };

  const nextState = {
    ...state,
    ratings: [...state.ratings, newRating],
  };

  return { ok: true, rating: newRating, state: nextState };
}

/**
 * Validates and creates a new Skill Offer from the Mentor Desk.
 */
export function createSkillOffer(
  state,
  { mentorId, title, category, level, duration, creditCost, description = '', slots = [] },
  nowMs = Date.now()
) {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, error: 'Mentor account not found.', state };
  }

  const cleanTitle = String(title || '').trim();
  if (cleanTitle.length < 3) {
    return { ok: false, error: 'Skill title must be at least 3 characters long.', state };
  }

  if (!SKILL_CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid skill category.', state };
  }

  if (!SKILL_LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid skill level.', state };
  }

  const numericDuration = Number(duration);
  if (![30, 60].includes(numericDuration)) {
    return { ok: false, error: 'Session duration must be 30 or 60 minutes.', state };
  }

  const numericCost = Number(creditCost);
  if (!Number.isInteger(numericCost) || numericCost < 1 || numericCost > 5) {
    return { ok: false, error: 'Credit cost must be an integer between 1 and 5.', state };
  }

  if (!Array.isArray(slots) || slots.length === 0) {
    return { ok: false, error: 'Add at least one future time slot before publishing.', state };
  }

  const formattedSlots = [];
  for (let i = 0; i < slots.length; i += 1) {
    const startMs = new Date(slots[i]).getTime();
    if (Number.isNaN(startMs)) {
      return { ok: false, error: 'One or more time slots have an invalid date/time.', state };
    }
    if (startMs <= nowMs) {
      return { ok: false, error: 'All time slots must be scheduled in the future.', state };
    }
    const endMs = startMs + numericDuration * 60 * 1000;

    // Prevent overlapping slots inside the same offer
    const overlapsExisting = formattedSlots.some(
      (existing) =>
        startMs < new Date(existing.endTime).getTime() &&
        new Date(existing.startTime).getTime() < endMs
    );
    if (overlapsExisting) {
      return { ok: false, error: 'Time slots within the same offer cannot overlap.', state };
    }

    formattedSlots.push({
      id: `slot-${nowMs}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
      isBooked: false,
      bookingId: null,
    });
  }

  const newOffer = {
    id: `offer-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    title: cleanTitle,
    mentorId,
    category,
    level,
    duration: numericDuration,
    creditCost: numericCost,
    description:
      String(description || '').trim() ||
      `Peer-led ${numericDuration}-minute ${level.toLowerCase()} session on ${cleanTitle}.`,
    slots: formattedSlots.sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    ),
  };

  return {
    ok: true,
    offer: newOffer,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
  };
}

/**
 * Recommends unbooked offers in categories the member previously booked.
 */
export function getRecommendedOffers(state, memberId, nowMs = Date.now()) {
  const bookedOfferIds = new Set(
    state.bookings.filter((b) => b.learnerId === memberId).map((b) => b.offerId)
  );

  const preferredCategories = new Set(
    state.offers.filter((o) => bookedOfferIds.has(o.id)).map((o) => o.category)
  );

  if (preferredCategories.size === 0) return [];

  return state.offers
    .filter((offer) => {
      if (offer.mentorId === memberId) return false;
      if (!preferredCategories.has(offer.category)) return false;
      const stats = getOfferStats(state, offer.id, nowMs);
      return !stats.isFullyBooked;
    })
    .slice(0, 3);
}

/**
 * Computes mentor leaderboard ranked by average rating and completed sessions.
 */
export function getMentorLeaderboard(state) {
  return state.members
    .map((member) => {
      const completedCount = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      ).length;

      const mentorRatings = state.ratings.filter((r) => r.mentorId === member.id);
      const averageRating =
        mentorRatings.length > 0
          ? Number(
              (
                mentorRatings.reduce((acc, r) => acc + r.score, 0) / mentorRatings.length
              ).toFixed(1)
            )
          : 0;

      const earnedCredits = state.transactions
        .filter((tx) => tx.memberId === member.id && tx.type === 'Earning')
        .reduce((acc, tx) => acc + tx.amount, 0);

      return {
        ...member,
        completedCount,
        ratingCount: mentorRatings.length,
        averageRating,
        earnedCredits,
      };
    })
    .sort((a, b) => {
      if (b.averageRating !== a.averageRating) return b.averageRating - a.averageRating;
      if (b.completedCount !== a.completedCount) return b.completedCount - a.completedCount;
      return b.earnedCredits - a.earnedCredits;
    });
}

/**
 * Formats a member's ledger transactions as CSV text for download.
 */
export function buildTransactionsCsv(transactions) {
  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const headers = ['Date & Time', 'Type', 'Amount', 'Related Session', 'Description', 'Updated Balance'];
  const rows = transactions.map((tx) => [
    new Date(tx.createdAt).toLocaleString('en-IN'),
    tx.type,
    tx.amount >= 0 ? `+${tx.amount}` : `${tx.amount}`,
    tx.relatedSessionId || '',
    tx.description || '',
    tx.balanceAfter,
  ]);
  return [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
}
