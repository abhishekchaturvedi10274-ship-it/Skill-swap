import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Coins,
  TrendingUp,
  ShieldCheck,
  CalendarClock,
  Award,
  Sparkles,
  Users,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { RollNumberBadge } from '../components/RollNumberBadge.jsx';
import { useSkillSwap } from '../context/SkillSwapContext.jsx';
import { getOfferStats } from '../utils/skillSwapEngine.js';

export function LandingPage() {
  const { state } = useSkillSwap();

  const totalSkills = state.offers.length;
  const activeLearners = state.members.length;
  const completedSessions = state.bookings.filter((b) => b.status === 'Completed').length;

  const previewOffers = state.offers.slice(0, 3).map((offer) => {
    const mentor = state.members.find((m) => m.id === offer.mentorId);
    const stats = getOfferStats(state, offer.id);
    return { offer, mentorName: mentor?.name || 'Peer Mentor', stats };
  });

  return (
    <div className="landing-page">
      {/* Sticky Top Navigation */}
      <header className="landing-nav">
        <div className="container landing-nav-inner">
          <Link to="/" aria-label="SkillSwap Home">
            <BrandLogo showTagline />
          </Link>

          <nav className="landing-nav-links" aria-label="Landing Navigation">
            <a href="#how-it-works">How It Works</a>
            <a href="#features">Features</a>
            <Link to="/dashboard">Marketplace</Link>
          </nav>

          <div className="landing-nav-actions">
            <RollNumberBadge compact />
            <Link to="/dashboard" className="btn btn-primary btn-sm">
              Explore Skills <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="hero-section">
          <div className="container hero-grid">
            <div>
              <div className="hero-eyebrow">
                <RollNumberBadge />
                <span className="badge badge-neutral">
                  <Sparkles size={13} color="var(--red-bright)" /> Teach One. Learn One. Grow Together.
                </span>
              </div>

              <h1 className="hero-title">
                Your Skills Have Value.{' '}
                <span className="hero-title-accent">Exchange Them.</span>
              </h1>

              <p className="hero-subtitle">
                SkillSwap is a peer-to-peer student learning platform where knowledge replaces money.
                Every new member starts with <strong>10 time credits</strong>—spend credits to book
                1-on-1 mentoring sessions and earn credits back whenever you teach peers.
              </p>

              <div className="hero-cta-row">
                <Link to="/dashboard" className="btn btn-primary btn-lg">
                  Explore Skills <ArrowRight size={18} />
                </Link>
                <Link to="/dashboard/mentor" className="btn btn-secondary btn-lg">
                  Offer a Skill
                </Link>
              </div>

              {/* Live Platform Stats */}
              <div className="hero-stats-grid">
                <div className="hero-stat-card">
                  <div className="hero-stat-value">{totalSkills}+</div>
                  <div className="hero-stat-label">Available Skills</div>
                </div>
                <div className="hero-stat-card">
                  <div className="hero-stat-value">{activeLearners}</div>
                  <div className="hero-stat-label">Active Learners</div>
                </div>
                <div className="hero-stat-card">
                  <div className="hero-stat-value">{completedSessions}</div>
                  <div className="hero-stat-label">Completed Sessions</div>
                </div>
              </div>
            </div>

            {/* Live Marketplace Snapshot Card */}
            <div className="hero-preview-card">
              <div className="hero-preview-header">
                <div>
                  <div style={{ fontSize: 12, color: 'var(--red-bright)', fontWeight: 700 }}>
                    LIVE PEER MARKETPLACE
                  </div>
                  <h2 style={{ fontSize: 19, marginTop: 3 }}>Trending Student Sessions</h2>
                </div>
                <span className="badge badge-red">10 Start Credits</span>
              </div>

              <div className="hero-preview-list">
                {previewOffers.map(({ offer, mentorName, stats }) => (
                  <div key={offer.id} className="hero-preview-item">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{offer.title}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                        {mentorName} • {offer.duration} mins • {offer.level}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          color: 'var(--red-bright)',
                        }}
                      >
                        {offer.creditCost} Credits
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text-secondary)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Star size={11} color="#fbbf24" fill="#fbbf24" />
                        {stats.ratingCount > 0 ? stats.averageRating : 'New'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 18,
                  paddingTop: 14,
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                }}
              >
                <span>No login required • Instant browser persistence</span>
                <Link to="/dashboard" style={{ color: 'var(--red-bright)', fontWeight: 600 }}>
                  Open App →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="section-block">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">How It Works</div>
              <h2 className="section-title">Three steps to trade knowledge without money</h2>
              <p className="section-desc">
                Built for college peers—learn practical skills from seniors and classmates while
                earning credits for teaching what you know best.
              </p>
            </div>

            <div className="steps-grid">
              <article className="card card-interactive step-card">
                <div className="step-number">01</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Compass size={18} color="var(--red-bright)" />
                  <h3 style={{ fontSize: 19 }}>Discover skills.</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Browse peer-led sessions across Web Dev, Data & AI, UI/UX, DSA, and Career Prep.
                  Filter by level, category, rating, and credit cost.
                </p>
              </article>

              <article className="card card-interactive step-card">
                <div className="step-number">02</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Coins size={18} color="var(--red-bright)" />
                  <h3 style={{ fontSize: 19 }}>Exchange time credits.</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Reserve an open slot using your 10 starter credits. Credits stay locked until the
                  mentor completes your session—protecting both learners and mentors.
                </p>
              </article>

              <article className="card card-interactive step-card">
                <div className="step-number">03</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <TrendingUp size={18} color="var(--red-bright)" />
                  <h3 style={{ fontSize: 19 }}>Learn and grow.</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Attend your session, leave a verified 1–5 star rating, and publish your own skill
                  offers in the Mentor Desk to earn credits back.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section id="features" className="section-block">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">Platform Highlights</div>
              <h2 className="section-title">Engineered with real-world credit rules</h2>
              <p className="section-desc">
                Every booking, cancellation refund, time-overlap check, and mentor payout is backed
                by a strict double-checked ledger.
              </p>
            </div>

            <div className="features-grid">
              <div className="card feature-card">
                <div className="feature-icon">
                  <ShieldCheck size={20} />
                </div>
                <h3 style={{ fontSize: 17, marginBottom: 8 }}>Balanced Credit Ledger</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Every booking, refund, and mentor earning writes a ledger entry. Wallet balances
                  always equal starting credits plus all transactions.
                </p>
              </div>

              <div className="card feature-card">
                <div className="feature-icon">
                  <CalendarClock size={20} />
                </div>
                <h3 style={{ fontSize: 17, marginBottom: 8 }}>Smart Slot & Overlap Guard</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Prevents double-booked slots, past bookings, self-booking, exceeding 3 active
                  sessions, or overlapping session times.
                </p>
              </div>

              <div className="card feature-card">
                <div className="feature-icon">
                  <CheckCircle2 size={20} />
                </div>
                <h3 style={{ fontSize: 17, marginBottom: 8 }}>Fair Cancellation Refunds</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Cancel at least 2 hours early for a 100% refund, or under 2 hours for a 50%
                  refund—while releasing the slot back to peers.
                </p>
              </div>

              <div className="card feature-card">
                <div className="feature-icon">
                  <Award size={20} />
                </div>
                <h3 style={{ fontSize: 17, marginBottom: 8 }}>Dedicated Mentor Desk</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Publish new skill offers with validated slots, track incoming bookings by start
                  time, and claim credits once a session begins.
                </p>
              </div>

              <div className="card feature-card">
                <div className="feature-icon">
                  <Users size={20} />
                </div>
                <h3 style={{ fontSize: 17, marginBottom: 8 }}>Instant Demo Member Switcher</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Switch seamlessly across five student profiles (Aarav, Priya, Rohan, Ananya, Kabir)
                  without passwords or login friction.
                </p>
              </div>

              <div className="card feature-card">
                <div className="feature-icon">
                  <Star size={20} />
                </div>
                <h3 style={{ fontSize: 17, marginBottom: 8 }}>Verified Ratings & Persistence</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                  Completed sessions unlock one-time ratings that update marketplace averages live
                  and persist in browser localStorage.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container landing-footer-inner">
          <BrandLogo showTagline size="sm" />
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
            <RollNumberBadge />
            <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
              Peer Skill Exchange & Time-Credit Platform
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
