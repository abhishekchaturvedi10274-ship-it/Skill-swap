import React, { useState, useMemo } from 'react';
import {
  PlusCircle,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trophy,
  Star,
  CalendarPlus,
  GraduationCap,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext.jsx';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData.js';
import { formatDateTime, formatRelativeTime, toLocalDateTimeInput } from '../utils/dateUtils.js';
import { getMentorLeaderboard, getOfferStats } from '../utils/skillSwapEngine.js';
import { EmptyState } from '../components/EmptyState.jsx';

export function MentorDeskPage() {
  const {
    state,
    currentMember,
    createOfferAction,
    completeSessionAction,
  } = useSkillSwap();

  // Offer creation form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState('Beginner');
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [description, setDescription] = useState('');
  const [slotInput, setSlotInput] = useState(() =>
    toLocalDateTimeInput(new Date(Date.now() + 24 * 60 * 60 * 1000))
  );
  const [pendingSlots, setPendingSlots] = useState([]);
  const [formError, setFormError] = useState('');
  const [deskError, setDeskError] = useState('');

  const memberNameById = useMemo(() => {
    const map = {};
    for (const m of state.members) map[m.id] = m.name;
    return map;
  }, [state.members]);

  // Bookings for this mentor's offers, sorted ascending by session start time
  const mentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === currentMember.id)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [state.bookings, currentMember.id]);

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === currentMember.id),
    [state.offers, currentMember.id]
  );

  const leaderboard = useMemo(() => getMentorLeaderboard(state), [state]);

  const handleAddSlot = () => {
    setFormError('');
    if (!slotInput) {
      setFormError('Please pick a date and time before adding a slot.');
      return;
    }
    const ms = new Date(slotInput).getTime();
    if (Number.isNaN(ms) || ms <= Date.now()) {
      setFormError('Slot time must be in the future.');
      return;
    }
    const iso = new Date(ms).toISOString();
    if (pendingSlots.includes(iso)) {
      setFormError('This slot has already been added.');
      return;
    }
    setPendingSlots((prev) =>
      [...prev, iso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    );
  };

  const handleAddQuickSlot = (hoursFromNow) => {
    setFormError('');
    const iso = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
    if (!pendingSlots.includes(iso)) {
      setPendingSlots((prev) =>
        [...prev, iso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
      );
    }
  };

  const handleRemoveSlot = (isoToRemove) => {
    setPendingSlots((prev) => prev.filter((s) => s !== isoToRemove));
  };

  const handlePublishOffer = (e) => {
    e.preventDefault();
    setFormError('');

    const result = createOfferAction({
      title,
      category,
      level,
      duration: Number(duration),
      creditCost: Number(creditCost),
      description,
      slots: pendingSlots,
    });

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setTitle('');
    setDescription('');
    setPendingSlots([]);
  };

  const handleMarkCompleted = (bookingId) => {
    setDeskError('');
    const result = completeSessionAction(bookingId);
    if (!result.ok) {
      setDeskError(result.error);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mentor Desk</h1>
          <p className="page-subtitle">
            Publish peer skill offers, manage incoming learner bookings, and claim credits after
            sessions begin.
          </p>
        </div>
        <div className="badge badge-neutral">
          Mentoring as {currentMember.name}
        </div>
      </div>

      <div className="two-col-grid">
        {/* Offer Creation Form */}
        <section className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <GraduationCap size={20} color="var(--red-bright)" />
            <h2 style={{ fontSize: 19 }}>Create New Skill Offer</h2>
          </div>

          {formError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Validation Error:</strong> {formError}
              </div>
            </div>
          )}

          <form onSubmit={handlePublishOffer} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field-group">
              <label htmlFor="offer-title" className="field-label">
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                className="input"
                placeholder="e.g., Tailwind CSS & Component Architecture"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field-group">
                <label htmlFor="offer-category" className="field-label">
                  Category *
                </label>
                <select
                  id="offer-category"
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="offer-level" className="field-label">
                  Level *
                </label>
                <select
                  id="offer-level"
                  className="select"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  {SKILL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field-group">
                <label htmlFor="offer-duration" className="field-label">
                  Duration *
                </label>
                <select
                  id="offer-duration"
                  className="select"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="offer-cost" className="field-label">
                  Credit Cost (1–5) *
                </label>
                <select
                  id="offer-cost"
                  className="select"
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((c) => (
                    <option key={c} value={c}>
                      {c} {c === 1 ? 'Credit' : 'Credits'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="offer-desc" className="field-label">
                Short Description
              </label>
              <textarea
                id="offer-desc"
                className="textarea"
                rows={2}
                placeholder="What will peers learn in this session?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Available Time Slots Builder */}
            <div
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <label htmlFor="slot-datetime" className="field-label">
                Available Time Slots * (At least 1 required)
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  id="slot-datetime"
                  type="datetime-local"
                  className="input"
                  style={{ flex: 1, minWidth: 190 }}
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="btn btn-secondary btn-sm"
                >
                  <CalendarPlus size={15} /> Add Slot
                </button>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleAddQuickSlot(4)}
                >
                  +4 hours
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleAddQuickSlot(24)}
                >
                  +1 day
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleAddQuickSlot(72)}
                >
                  +3 days
                </button>
              </div>

              {pendingSlots.length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  No slots added yet. Offers without a time slot cannot be published.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {pendingSlots.map((iso) => (
                    <div
                      key={iso}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'var(--bg-elevated)',
                        padding: '8px 10px',
                        borderRadius: 8,
                        fontSize: 13,
                      }}
                    >
                      <span>{formatDateTime(iso)}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(iso)}
                        className="btn btn-ghost btn-sm"
                        aria-label="Remove slot"
                        style={{ padding: 4, color: 'var(--red-bright)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary">
              <PlusCircle size={17} /> Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Incoming Bookings on Mentor's Offers */}
        <section className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <h2 style={{ fontSize: 19 }}>Incoming Bookings</h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                Sorted by session start time. Complete sessions after their start time to earn
                credits.
              </p>
            </div>
            <span className="badge badge-neutral">{mentorBookings.length} total</span>
          </div>

          {deskError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Cannot Complete:</strong> {deskError}
              </div>
            </div>
          )}

          {mentorBookings.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No incoming bookings yet"
              description="When peers book your skill offers, their sessions will appear here sorted by start time."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {mentorBookings.map((booking) => {
                const learnerName = memberNameById[booking.learnerId] || 'Learner';
                const hasStarted = Date.now() >= new Date(booking.startTime).getTime();

                const statusBadge =
                  booking.status === 'Booked'
                    ? 'badge-info'
                    : booking.status === 'Completed'
                      ? 'badge-success'
                      : 'badge-red';

                return (
                  <div
                    key={booking.id}
                    className="card-elevated"
                    style={{
                      padding: 15,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="badge badge-neutral">{booking.id}</span>
                        <span className={`badge ${statusBadge}`}>{booking.status}</span>
                      </div>
                      <span style={{ fontWeight: 700, color: 'var(--red-bright)', fontSize: 13.5 }}>
                        +{booking.credits} credits
                      </span>
                    </div>

                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{booking.skillTitle}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                        Learner: <strong style={{ color: 'var(--text-main)' }}>{learnerName}</strong> •{' '}
                        {formatDateTime(booking.startTime)} ({formatRelativeTime(booking.startTime)})
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {booking.status === 'Booked'
                          ? hasStarted
                            ? 'Start time reached — ready to complete'
                            : 'Locked until scheduled start time'
                          : booking.status === 'Completed'
                            ? 'Credits added to your wallet'
                            : 'Cancelled by learner'}
                      </span>

                      {booking.status === 'Booked' && (
                        <button
                          type="button"
                          onClick={() => handleMarkCompleted(booking.id)}
                          className={`btn btn-sm ${hasStarted ? 'btn-primary' : 'btn-secondary'}`}
                        >
                          <CheckCircle2 size={14} /> Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Your Published Offers */}
      <section className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 18, marginBottom: 14 }}>
          Your Published Skill Offers ({myOffers.length})
        </h2>
        <div className="three-col-grid">
          {myOffers.map((offer) => {
            const stats = getOfferStats(state, offer.id);
            return (
              <div key={offer.id} className="card-elevated" style={{ padding: 15 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span className="badge badge-neutral">{offer.category}</span>
                  <span className="badge badge-red">{offer.creditCost} Credits</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, marginTop: 10 }}>{offer.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {offer.level} • {offer.duration} mins • {stats.availableSlotCount} open slots
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                    marginTop: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Star size={13} color="#fbbf24" fill={stats.ratingCount > 0 ? '#fbbf24' : 'none'} />
                  {stats.ratingCount > 0
                    ? `${stats.averageRating} (${stats.ratingCount} ratings)`
                    : 'No ratings yet'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mentor Leaderboard (Extra Feature) */}
      <section className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 }}>
          <Trophy size={18} color="var(--red-bright)" />
          <h2 style={{ fontSize: 18 }}>Peer Mentor Leaderboard</h2>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Mentor</th>
                <th>Avg Rating</th>
                <th>Completed Sessions</th>
                <th>Credits Earned</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row, idx) => (
                <tr key={row.id}>
                  <td>
                    <span className={`badge ${idx === 0 ? 'badge-solid-red' : 'badge-neutral'}`}>
                      #{idx + 1}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{row.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{row.department}</div>
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Star size={13} color="#fbbf24" fill={row.ratingCount > 0 ? '#fbbf24' : 'none'} />
                      {row.ratingCount > 0 ? `${row.averageRating} (${row.ratingCount})` : '—'}
                    </span>
                  </td>
                  <td>{row.completedCount}</td>
                  <td style={{ fontWeight: 700, color: '#4ade80' }}>+{row.earnedCredits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
