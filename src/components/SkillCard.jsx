import React from 'react';
import { Clock, Star, Coins, CalendarCheck, UserCheck } from 'lucide-react';

export function SkillCard({
  offer,
  mentorName,
  stats,
  isOwnOffer,
  isRecommended = false,
  onBook,
}) {
  const { averageRating, ratingCount, availableSlotCount, isFullyBooked } = stats;

  const levelBadgeClass =
    offer.level === 'Beginner'
      ? 'badge-success'
      : offer.level === 'Intermediate'
        ? 'badge-info'
        : 'badge-warning';

  return (
    <article className="card card-interactive skill-card">
      <div className="skill-card-top">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <span className="badge badge-neutral">{offer.category}</span>
          <span className={`badge ${levelBadgeClass}`}>{offer.level}</span>
          {isRecommended && <span className="badge badge-red">Recommended</span>}
        </div>
        {isFullyBooked ? (
          <span className="badge badge-solid-red">Fully Booked</span>
        ) : isOwnOffer ? (
          <span className="badge badge-neutral">Your Offer</span>
        ) : (
          <span className="badge badge-success">{availableSlotCount} slots left</span>
        )}
      </div>

      <div>
        <h3 className="skill-card-title">{offer.title}</h3>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            color: 'var(--text-secondary)',
            fontSize: 13.5,
            marginTop: 6,
          }}
        >
          <UserCheck size={14} color="var(--red-bright)" />
          <span>Mentor: {mentorName}</span>
        </div>
        <p
          style={{
            color: 'var(--text-secondary)',
            fontSize: 13.5,
            marginTop: 10,
            lineHeight: 1.5,
          }}
        >
          {offer.description}
        </p>
      </div>

      <div className="skill-card-meta">
        <span className="badge badge-neutral">
          <Clock size={12} /> {offer.duration} mins
        </span>
        <span className="badge badge-neutral">
          <Star size={12} color="#fbbf24" fill={ratingCount > 0 ? '#fbbf24' : 'none'} />{' '}
          {ratingCount > 0 ? `${averageRating} (${ratingCount})` : 'No ratings yet'}
        </span>
        <span className="badge badge-neutral">
          <CalendarCheck size={12} /> {availableSlotCount} available
        </span>
      </div>

      <div className="skill-card-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Coins size={17} color="var(--red-bright)" />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
            {offer.creditCost}
          </span>
          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {offer.creditCost === 1 ? 'credit' : 'credits'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onBook(offer)}
          disabled={isFullyBooked}
          className={`btn btn-sm ${isFullyBooked || isOwnOffer ? 'btn-secondary' : 'btn-primary'}`}
        >
          {isFullyBooked ? 'Fully Booked' : isOwnOffer ? 'Own Offer' : 'Book Session'}
        </button>
      </div>
    </article>
  );
}
