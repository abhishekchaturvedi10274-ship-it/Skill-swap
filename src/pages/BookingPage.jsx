import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  Coins,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext.jsx';
import { formatDate, formatTime, formatDateTime, formatRelativeTime } from '../utils/dateUtils.js';
import { getOfferStats, validateBooking } from '../utils/skillSwapEngine.js';

export function BookingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, currentMember, currentWallet, bookSessionAction } = useSkillSwap();

  const paramOfferId = searchParams.get('offerId');
  const defaultBookableOfferId = useMemo(() => {
    const bookable = state.offers.find((o) => {
      const stats = getOfferStats(state, o.id);
      return o.mentorId !== currentMember.id && !stats.isFullyBooked;
    });
    return bookable?.id || state.offers[0]?.id || '';
  }, [state, currentMember.id]);

  const [selectedOfferId, setSelectedOfferId] = useState(paramOfferId || defaultBookableOfferId);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const paramId = searchParams.get('offerId');
    if (paramId && state.offers.some((o) => o.id === paramId)) {
      setSelectedOfferId(paramId);
      setSelectedSlotId('');
      setErrorMessage('');
      setConfirmedBooking(null);
    }
  }, [searchParams, state.offers]);

  const selectedOffer = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId) || state.offers[0],
    [state.offers, selectedOfferId]
  );

  const mentor = useMemo(
    () => state.members.find((m) => m.id === selectedOffer?.mentorId),
    [state.members, selectedOffer]
  );

  const offerStats = useMemo(
    () => (selectedOffer ? getOfferStats(state, selectedOffer.id) : null),
    [state, selectedOffer]
  );

  // Show upcoming slots (and booked future slots so user can see taken status cleanly)
  const displaySlots = useMemo(() => {
    if (!selectedOffer) return [];
    const nowMs = Date.now();
    return [...selectedOffer.slots]
      .filter((slot) => new Date(slot.endTime).getTime() > nowMs - 60 * 60 * 1000)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [selectedOffer]);

  const selectedSlot = useMemo(
    () => selectedOffer?.slots.find((s) => s.id === selectedSlotId) || null,
    [selectedOffer, selectedSlotId]
  );

  const preflightCheck = useMemo(() => {
    if (!selectedOffer || !selectedSlotId) return null;
    return validateBooking(
      state,
      {
        learnerId: currentMember.id,
        offerId: selectedOffer.id,
        slotId: selectedSlotId,
      },
      Date.now()
    );
  }, [state, currentMember.id, selectedOffer, selectedSlotId]);

  const handleOfferChange = (nextId) => {
    setSelectedOfferId(nextId);
    setSelectedSlotId('');
    setErrorMessage('');
    setConfirmedBooking(null);
    setSearchParams({ offerId: nextId });
  };

  const handleConfirmBooking = () => {
    setErrorMessage('');
    setConfirmedBooking(null);

    if (!selectedOffer) {
      setErrorMessage('Please select a skill offer.');
      return;
    }
    if (!selectedSlotId) {
      setErrorMessage('Please choose an available time slot first.');
      return;
    }

    const result = bookSessionAction({
      offerId: selectedOffer.id,
      slotId: selectedSlotId,
    });

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    setConfirmedBooking(result.booking);
    setSelectedSlotId('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Session Booking</h1>
          <p className="page-subtitle">
            Pick a skill offer and an available 7-day slot. Credits are deducted on booking and held
            until the mentor marks the session Completed.
          </p>
        </div>
        <Link to="/dashboard" className="btn btn-secondary btn-sm">
          Browse Marketplace
        </Link>
      </div>

      {/* Confirmation Receipt */}
      {confirmedBooking && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              Booking Confirmed — ID: {confirmedBooking.id}
            </div>
            <div style={{ marginTop: 4 }}>
              <strong>{confirmedBooking.skillTitle}</strong> scheduled for{' '}
              {formatDateTime(confirmedBooking.startTime)} ({confirmedBooking.duration} mins).{' '}
              <strong>{confirmedBooking.credits} credits</strong> deducted from your wallet.
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
              <Link to="/dashboard/sessions" className="btn btn-primary btn-sm">
                View in My Sessions <ArrowRight size={14} />
              </Link>
              <Link to="/dashboard/wallet" className="btn btn-secondary btn-sm">
                Check Credit Wallet
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Blocked Error Banner */}
      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Booking Blocked:</strong> {errorMessage}
          </div>
        </div>
      )}

      <div className="two-col-grid">
        {/* Step 1 & 2: Offer + Slot Picker */}
        <section className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="field-group">
            <label htmlFor="booking-offer-select" className="field-label">
              1. Select Skill Offer
            </label>
            <select
              id="booking-offer-select"
              className="select"
              value={selectedOffer?.id || ''}
              onChange={(e) => handleOfferChange(e.target.value)}
            >
              {state.offers.map((offer) => {
                const offerMentor = state.members.find((m) => m.id === offer.mentorId);
                const stats = getOfferStats(state, offer.id);
                const tag =
                  offer.mentorId === currentMember.id
                    ? ' [Your Offer]'
                    : stats.isFullyBooked
                      ? ' [Fully Booked]'
                      : ` [${stats.availableSlotCount} open]`;
                return (
                  <option key={offer.id} value={offer.id}>
                    {offer.title} — {offerMentor?.name} ({offer.creditCost} cr){tag}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedOffer && (
            <>
              <div
                style={{
                  padding: 16,
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <span className="badge badge-neutral">{selectedOffer.category}</span>
                  {selectedOffer.mentorId === currentMember.id ? (
                    <span className="badge badge-red">Your Own Offer (Cannot Book)</span>
                  ) : offerStats?.isFullyBooked ? (
                    <span className="badge badge-solid-red">Fully Booked</span>
                  ) : (
                    <span className="badge badge-success">
                      {offerStats?.availableSlotCount} Available Slots
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize: 19, marginTop: 4 }}>{selectedOffer.title}</h2>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  {selectedOffer.description}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13, marginTop: 4 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <UserCheck size={14} color="var(--red-bright)" /> {mentor?.name}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={14} color="var(--red-bright)" /> {selectedOffer.duration} mins
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Coins size={14} color="var(--red-bright)" /> {selectedOffer.creditCost} Credits
                  </span>
                </div>
              </div>

              <div className="field-group">
                <span className="field-label">2. Select a Time Slot (Next 7 Days)</span>
                {displaySlots.length === 0 ? (
                  <div className="alert alert-warning">
                    <ShieldAlert size={18} />
                    <span>No slots exist for this offer yet.</span>
                  </div>
                ) : (
                  <div className="slot-grid">
                    {displaySlots.map((slot) => {
                      const isPast = new Date(slot.startTime).getTime() <= Date.now();
                      const isSelected = selectedSlotId === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            setSelectedSlotId(slot.id);
                            setErrorMessage('');
                          }}
                          className={`slot-btn ${isSelected ? 'selected' : ''} ${
                            slot.isBooked || isPast ? 'taken' : ''
                          }`}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <span style={{ fontWeight: 700, fontSize: 13 }}>
                              {formatDate(slot.startTime)}
                            </span>
                            {slot.isBooked ? (
                              <span className="badge badge-solid-red" style={{ fontSize: 10, padding: '2px 6px' }}>
                                Taken
                              </span>
                            ) : isPast ? (
                              <span className="badge badge-neutral" style={{ fontSize: 10, padding: '2px 6px' }}>
                                Past
                              </span>
                            ) : (
                              <span className="badge badge-success" style={{ fontSize: 10, padding: '2px 6px' }}>
                                Open
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--text-main)' }}>
                            {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            {formatRelativeTime(slot.startTime)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* Step 3 & 4: Session Summary + Validation + Confirm */}
        <aside className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <h2 style={{ fontSize: 19 }}>3. Booking Summary</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              Review session details and credit balance before confirming.
            </p>
          </div>

          {selectedOffer && (
            <div
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 11,
                fontSize: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Learner</span>
                <strong>{currentMember.name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Mentor</span>
                <strong>{mentor?.name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Skill</span>
                <strong style={{ textAlign: 'right' }}>{selectedOffer.title}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Selected Slot</span>
                <strong style={{ textAlign: 'right' }}>
                  {selectedSlot ? formatDateTime(selectedSlot.startTime) : 'Not selected'}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Duration</span>
                <strong>{selectedOffer.duration} minutes</strong>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '4px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Current Balance</span>
                <strong>{currentWallet.balance} credits</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Session Cost</span>
                <strong style={{ color: 'var(--red-bright)' }}>-{selectedOffer.creditCost} credits</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Balance After Booking</span>
                <strong>
                  {currentWallet.balance - selectedOffer.creditCost} credits
                </strong>
              </div>
            </div>
          )}

          {/* Live Rule Pre-Check */}
          {preflightCheck && !preflightCheck.ok && (
            <div className="alert alert-warning">
              <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 13 }}>{preflightCheck.error}</div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={handleConfirmBooking}
            style={{ width: '100%' }}
          >
            <CalendarCheck size={18} /> Confirm Booking
          </button>

          <div
            style={{
              fontSize: 12.5,
              color: 'var(--text-muted)',
              lineHeight: 1.55,
              background: 'var(--bg-secondary)',
              padding: 12,
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <strong>Booking Rules:</strong> Max 3 active sessions at once • No overlapping session
            times • Past, taken, or self-mentored offers are blocked • Mentor receives credits only
            after completion.
          </div>
        </aside>
      </div>
    </div>
  );
}
