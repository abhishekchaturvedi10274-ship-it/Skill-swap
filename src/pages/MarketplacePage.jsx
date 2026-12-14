import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, AlertCircle, Store } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext.jsx';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData.js';
import { getOfferStats, getRecommendedOffers } from '../utils/skillSwapEngine.js';
import { SkillCard } from '../components/SkillCard.jsx';
import { EmptyState } from '../components/EmptyState.jsx';

export function MarketplacePage() {
  const navigate = useNavigate();
  const { state, currentMember, notify } = useSkillSwap();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [inlineError, setInlineError] = useState('');

  const memberNameById = useMemo(() => {
    const map = {};
    for (const m of state.members) {
      map[m.id] = m.name;
    }
    return map;
  }, [state.members]);

  const recommendedOffers = useMemo(
    () => getRecommendedOffers(state, currentMember.id),
    [state, currentMember.id]
  );

  const recommendedIds = useMemo(
    () => new Set(recommendedOffers.map((o) => o.id)),
    [recommendedOffers]
  );

  const enrichedOffers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = state.offers
      .map((offer) => {
        const mentorName = memberNameById[offer.mentorId] || 'Peer Mentor';
        const stats = getOfferStats(state, offer.id);
        return { offer, mentorName, stats };
      })
      .filter(({ offer, mentorName }) => {
        if (selectedCategory !== 'All' && offer.category !== selectedCategory) return false;
        if (selectedLevel !== 'All' && offer.level !== selectedLevel) return false;
        if (query) {
          const matchesTitle = offer.title.toLowerCase().includes(query);
          const matchesMentor = mentorName.toLowerCase().includes(query);
          if (!matchesTitle && !matchesMentor) return false;
        }
        return true;
      });

    return filtered.sort((a, b) => {
      if (sortBy === 'cost-asc') return a.offer.creditCost - b.offer.creditCost;
      if (sortBy === 'cost-desc') return b.offer.creditCost - a.offer.creditCost;
      if (sortBy === 'rating-desc') {
        if (b.stats.averageRating !== a.stats.averageRating) {
          return b.stats.averageRating - a.stats.averageRating;
        }
        return b.stats.ratingCount - a.stats.ratingCount;
      }
      if (sortBy === 'rating-asc') {
        return a.stats.averageRating - b.stats.averageRating;
      }
      // Featured: available offers first, then higher rating
      if (a.stats.isFullyBooked !== b.stats.isFullyBooked) {
        return a.stats.isFullyBooked ? 1 : -1;
      }
      return b.stats.averageRating - a.stats.averageRating;
    });
  }, [state, memberNameById, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const handleBookClick = (offer) => {
    setInlineError('');
    const stats = getOfferStats(state, offer.id);
    if (stats.isFullyBooked) {
      const msg = `"${offer.title}" is currently Fully Booked.`;
      setInlineError(msg);
      notify({ type: 'error', title: 'Fully Booked', message: msg });
      return;
    }
    if (offer.mentorId === currentMember.id) {
      const msg = 'You cannot book your own skill offer.';
      setInlineError(msg);
      notify({ type: 'error', title: 'Booking Blocked', message: msg });
      return;
    }
    navigate(`/dashboard/book?offerId=${encodeURIComponent(offer.id)}`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('featured');
    setInlineError('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Skill Marketplace</h1>
          <p className="page-subtitle">
            Browse {state.offers.length} peer-led skill offers. Search, filter, and book an open
            time slot with credits.
          </p>
        </div>
        <div className="badge badge-neutral">
          Showing {enrichedOffers.length} of {state.offers.length} offers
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

      {/* Search, Filter & Sort Controls */}
      <div className="card filter-bar">
        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="input"
            style={{ paddingLeft: 38 }}
            placeholder="Search by skill title or mentor name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search skills or mentors"
          />
        </div>

        <select
          className="select"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {SKILL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
          aria-label="Filter by level"
        >
          <option value="All">All Levels</option>
          {SKILL_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SlidersHorizontal size={16} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
          <select
            className="select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort skill offers"
          >
            <option value="featured">Sort: Featured</option>
            <option value="cost-asc">Credit Cost: Low to High</option>
            <option value="cost-desc">Credit Cost: High to Low</option>
            <option value="rating-desc">Rating: High to Low</option>
            <option value="rating-asc">Rating: Low to High</option>
          </select>
        </div>
      </div>

      {/* Recommended Skills Strip (shown when member has prior category history) */}
      {recommendedOffers.length > 0 &&
        selectedCategory === 'All' &&
        selectedLevel === 'All' &&
        !searchQuery && (
          <section
            className="card"
            style={{
              padding: 18,
              borderColor: 'var(--red-border)',
              background: 'linear-gradient(135deg, rgba(215, 25, 32, 0.08), var(--bg-card))',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Sparkles size={17} color="var(--red-bright)" />
              <h2 style={{ fontSize: 16 }}>
                Recommended for {currentMember.name.split(' ')[0]}
              </h2>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Based on categories you booked previously
              </span>
            </div>
            <div className="three-col-grid">
              {recommendedOffers.map((offer) => {
                const stats = getOfferStats(state, offer.id);
                return (
                  <div
                    key={offer.id}
                    className="card-elevated"
                    style={{
                      padding: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11.5, color: 'var(--red-bright)', fontWeight: 700 }}>
                        {offer.category}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 2 }}>
                        {offer.title}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {memberNameById[offer.mentorId]} • {offer.creditCost} credits
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleBookClick(offer)}
                    >
                      Book Now
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

      {/* Skill Offers Grid */}
      {enrichedOffers.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No matching skills found"
          description="Try clearing your search text or changing the category and level filters."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="skills-grid">
          {enrichedOffers.map(({ offer, mentorName, stats }) => (
            <SkillCard
              key={offer.id}
              offer={offer}
              mentorName={mentorName}
              stats={stats}
              isOwnOffer={offer.mentorId === currentMember.id}
              isRecommended={recommendedIds.has(offer.id)}
              onBook={handleBookClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}
