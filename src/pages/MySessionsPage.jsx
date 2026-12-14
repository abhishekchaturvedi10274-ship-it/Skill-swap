import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  CalendarDays,
  List,
  Star,
  XCircle,
  AlertCircle,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext.jsx';
import { formatDateTime, formatDate, formatTime, formatRelativeTime } from '../utils/dateUtils.js';
import { calculateCancellationRefund } from '../utils/skillSwapEngine.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EmptyState } from '../components/EmptyState.jsx';

export function MySessionsPage() {
  const navigate = useNavigate();
  const {
    state,
    currentMember,
    cancelSessionAction,
    rateSessionAction,
  } = useSkillSwap();

  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('list');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [inlineError, setInlineError] = useState('');

  // Local rating draft per bookingId
  const [ratingDrafts, setRatingDrafts] = useState({});

  const memberNameById = useMemo(() => {
    const map = {};
    for (const m of state.members) map[m.id] = m.name;
    return map;
  }, [state.members]);

  const ratingByBookingId = useMemo(() => {
    const map = {};
    for (const r of state.ratings) map[r.bookingId] = r;
    return map;
  }, [state.ratings]);

  const myBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === currentMember.id)
      .filter((b) => (statusFilter === 'All' ? true : b.status === statusFilter))
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [state.bookings, currentMember.id, statusFilter]);

  const upcomingBookedGrouped = useMemo(() => {
    const booked = state.bookings
      .filter((b) => b.learnerId === currentMember.id && b.status === 'Booked')
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    const groups = [];
    for (const item of booked) {
      const dayLabel = formatDate(item.startTime);
      let group = groups.find((g) => g.dayLabel === dayLabel);
      if (!group) {
        group = { dayLabel, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    }
    return groups;
  }, [state.bookings, currentMember.id]);

  const cancelPreview = useMemo(() => {
    if (!cancelTarget) return null;
    return calculateCancellationRefund(cancelTarget, Date.now());
  }, [cancelTarget]);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const res = cancelSessionAction(cancelTarget.id);
    if (!res.ok) {
      setInlineError(res.error);
    } else {
      setInlineError('');
    }
    setCancelTarget(null);
  };

  const handleRatingSubmit = (bookingId) => {
    setInlineError('');
    const draft = ratingDrafts[bookingId] || { score: 0, comment: '' };
    const res = rateSessionAction({
      bookingId,
      score: draft.score,
      comment: draft.comment || '',
    });
    if (!res.ok) {
      setInlineError(res.error);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Sessions</h1>
          <p className="page-subtitle">
            Manage your booked, completed, and cancelled learning sessions, refunds, and mentor
            ratings.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <List size={15} /> List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`btn btn-sm ${viewMode === 'calendar' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <CalendarDays size={15} /> Upcoming Calendar
          </button>
        </div>
      </div>

      {inlineError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Action Blocked:</strong> {inlineError}
          </div>
        </div>
      )}

      {/* Refund Policy Info */}
      <div className="alert alert-info">
        <Clock size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Cancellation Policy:</strong> Cancel <strong>2+ hours</strong> before start for a{' '}
          <strong>100% credit refund</strong>. Cancel <strong>under 2 hours</strong> before start for
          a <strong>50% refund</strong> (rounded down). Cancelling immediately releases the slot.
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {upcomingBookedGrouped.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No upcoming booked sessions"
              description="You have no active Booked sessions on your calendar. Explore the marketplace to book one!"
              actionLabel="Explore Marketplace"
              onAction={() => navigate('/dashboard')}
            />
          ) : (
            upcomingBookedGrouped.map((group) => (
              <div key={group.dayLabel} className="card" style={{ padding: 20 }}>
                <h2 style={{ fontSize: 17, marginBottom: 14, color: 'var(--red-bright)' }}>
                  {group.dayLabel}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {group.items.map((session) => (
                    <div
                      key={session.id}
                      className="card-elevated"
                      style={{
                        padding: 14,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {session.id} • {formatTime(session.startTime)} –{' '}
                          {formatTime(session.endTime)} ({formatRelativeTime(session.startTime)})
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 15.5, marginTop: 2 }}>
                          {session.skillTitle}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          Mentor: {memberNameById[session.mentorId]} • {session.duration} mins •{' '}
                          {session.credits} credits
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setCancelTarget(session)}
                      >
                        <XCircle size={14} /> Cancel Session
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      ) : (
        <>
          {/* Status Filter Tabs */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['All', 'Booked', 'Completed', 'Cancelled'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
              >
                {status}
              </button>
            ))}
          </div>

          {myBookings.length === 0 ? (
            <EmptyState
              icon={BookOpenCheck}
              title="No sessions in this view"
              description="Book a peer session from the Skill Marketplace or switch status filters."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {myBookings.map((booking) => {
                const mentorName = memberNameById[booking.mentorId] || 'Peer Mentor';
                const existingRating = ratingByBookingId[booking.id];
                const draft = ratingDrafts[booking.id] || { score: 0, comment: '' };

                const statusClass =
                  booking.status === 'Booked'
                    ? 'badge-info'
                    : booking.status === 'Completed'
                      ? 'badge-success'
                      : 'badge-red';

                return (
                  <article key={booking.id} className="card" style={{ padding: 20 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 14,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="badge badge-neutral">{booking.id}</span>
                          <span className={`badge ${statusClass}`}>{booking.status}</span>
                          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                            {formatRelativeTime(booking.startTime)}
                          </span>
                        </div>
                        <h3 style={{ fontSize: 18 }}>{booking.skillTitle}</h3>
                        <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                          Mentor: <strong style={{ color: 'var(--text-main)' }}>{mentorName}</strong>{' '}
                          • {formatDateTime(booking.startTime)} • {booking.duration} mins •{' '}
                          <strong style={{ color: 'var(--red-bright)' }}>
                            {booking.credits} credits
                          </strong>
                        </div>
                      </div>

                      <div>
                        {booking.status === 'Booked' ? (
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => {
                              setInlineError('');
                              setCancelTarget(booking);
                            }}
                          >
                            <XCircle size={15} /> Cancel Session
                          </button>
                        ) : (
                          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                            {booking.status === 'Completed'
                              ? 'Completed — cannot cancel'
                              : 'Cancelled — slot released'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Rating Widget for Completed Sessions */}
                    {booking.status === 'Completed' && (
                      <div
                        style={{
                          marginTop: 16,
                          paddingTop: 14,
                          borderTop: '1px solid var(--border-subtle)',
                        }}
                      >
                        {existingRating ? (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: 10,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <CheckCircle2 size={16} color="var(--success)" />
                              <span style={{ fontWeight: 600, fontSize: 13.5 }}>
                                Your Rating: {existingRating.score}/5
                              </span>
                              <div className="star-row" aria-label={`Rated ${existingRating.score} out of 5`}>
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <Star
                                    key={n}
                                    size={15}
                                    color="#fbbf24"
                                    fill={n <= existingRating.score ? '#fbbf24' : 'none'}
                                  />
                                ))}
                              </div>
                            </div>
                            {existingRating.comment && (
                              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                “{existingRating.comment}”
                              </span>
                            )}
                          </div>
                        ) : (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: 12,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                              <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                                Rate this session (1–5):
                              </span>
                              <div className="star-row">
                                {[1, 2, 3, 4, 5].map((starVal) => (
                                  <button
                                    key={starVal}
                                    type="button"
                                    className={`star-btn ${draft.score >= starVal ? 'filled' : ''}`}
                                    aria-label={`Rate ${starVal} stars`}
                                    onClick={() =>
                                      setRatingDrafts((prev) => ({
                                        ...prev,
                                        [booking.id]: { ...draft, score: starVal },
                                      }))
                                    }
                                  >
                                    <Star
                                      size={18}
                                      fill={draft.score >= starVal ? '#fbbf24' : 'none'}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: 8, flex: 1, minWidth: 240, maxWidth: 420 }}>
                              <input
                                type="text"
                                className="input"
                                placeholder="Optional feedback..."
                                value={draft.comment}
                                onChange={(e) =>
                                  setRatingDrafts((prev) => ({
                                    ...prev,
                                    [booking.id]: { ...draft, comment: e.target.value },
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleRatingSubmit(booking.id)}
                              >
                                Submit Rating
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Link to book more */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Link to="/dashboard/book" className="btn btn-secondary btn-sm">
          Book Another Session
        </Link>
      </div>

      {/* Cancel Session Confirmation Modal with Exact Refund Calculation */}
      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title={`Cancel Session ${cancelTarget?.id || ''}?`}
        message={
          cancelTarget && cancelPreview
            ? `Cancelling "${cancelTarget.skillTitle}" (${formatDateTime(cancelTarget.startTime)}) will release the time slot and issue a ${cancelPreview.refundRate}% refund of ${cancelPreview.refundAmount} credit(s) back to your wallet.`
            : ''
        }
        confirmLabel={
          cancelPreview
            ? `Cancel & Refund ${cancelPreview.refundAmount} Credit(s)`
            : 'Cancel Session'
        }
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
