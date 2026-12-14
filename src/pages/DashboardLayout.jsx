import React, { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  Store,
  Wallet,
  CalendarPlus,
  BookOpenCheck,
  GraduationCap,
  Coins,
  RotateCcw,
  Menu,
  X,
  ArrowLeft,
  Bell,
  Users,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { RollNumberBadge } from '../components/RollNumberBadge.jsx';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { useSkillSwap } from '../context/SkillSwapContext.jsx';
import { MAX_ACTIVE_BOOKINGS } from '../utils/skillSwapEngine.js';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Skill Marketplace', icon: Store, end: true },
  { to: '/dashboard/wallet', label: 'Credit Wallet', icon: Wallet },
  { to: '/dashboard/book', label: 'Session Booking', icon: CalendarPlus },
  { to: '/dashboard/sessions', label: 'My Sessions', icon: BookOpenCheck },
  { to: '/dashboard/mentor', label: 'Mentor Desk', icon: GraduationCap },
];

export function DashboardLayout() {
  const {
    state,
    currentMember,
    currentWallet,
    recentAlerts,
    switchMember,
    resetDemoDataAction,
  } = useSkillSwap();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const activeBookingsCount = state.bookings.filter(
    (b) => b.learnerId === currentMember.id && b.status === 'Booked'
  ).length;

  const completedCount = state.bookings.filter(
    (b) =>
      (b.learnerId === currentMember.id || b.mentorId === currentMember.id) &&
      b.status === 'Completed'
  ).length;

  const myOffersCount = state.offers.filter((o) => o.mentorId === currentMember.id).length;

  return (
    <div className="dashboard-shell">
      {/* Mobile Sidebar Backdrop */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Dashboard Navigation">
        <div className="sidebar-brand">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link to="/" onClick={() => setSidebarOpen(false)}>
              <BrandLogo size="sm" />
            </Link>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>
          <div style={{ marginTop: 12 }}>
            <RollNumberBadge />
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-item-left">
                <Icon size={18} />
                <span>{label}</span>
              </span>
              {label === 'My Sessions' && activeBookingsCount > 0 && (
                <span className="badge badge-red" style={{ padding: '2px 7px', fontSize: 11 }}>
                  {activeBookingsCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Active Profile</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>{currentMember.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {currentMember.department}
            </div>
          </div>

          <Link
            to="/"
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start' }}
          >
            <ArrowLeft size={15} /> Back to Landing Page
          </Link>

          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => setResetModalOpen(true)}
            style={{ justifyContent: 'flex-start' }}
          >
            <RotateCcw size={15} /> Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="dashboard-main">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Teach One. Learn One. Grow Together.
              </div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>
                SkillSwap Workspace • College Roll Number: 110
              </div>
            </div>
          </div>

          <div className="topbar-right">
            {/* Member Switcher */}
            <div className="member-switcher">
              <Users size={15} color="var(--red-bright)" />
              <label htmlFor="member-select" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Member:
              </label>
              <select
                id="member-select"
                value={currentMember.id}
                onChange={(e) => switchMember(e.target.value)}
                aria-label="Select demo member"
              >
                {state.members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Credit Balance */}
            <Link to="/dashboard/wallet" className="credit-pill" title="View Credit Wallet">
              <Coins size={16} color="var(--red-bright)" />
              <span>{currentWallet.balance} Credits</span>
            </Link>

            {/* Notifications Button */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setAlertsOpen((prev) => !prev)}
                aria-label="Toggle activity notifications"
              >
                <Bell size={15} />
                {recentAlerts.length > 0 && (
                  <span className="badge badge-solid-red" style={{ padding: '1px 6px', fontSize: 11 }}>
                    {recentAlerts.length}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div
                  className="card-elevated"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 8px)',
                    width: 320,
                    maxHeight: 340,
                    overflowY: 'auto',
                    padding: 14,
                    zIndex: 60,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 10,
                    }}
                  >
                    <strong style={{ fontSize: 13.5 }}>Recent Activity</strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setAlertsOpen(false)}
                      style={{ padding: 4 }}
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {recentAlerts.length === 0 ? (
                    <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      No recent notifications yet. Actions like booking, cancelling, or completing
                      sessions appear here.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {recentAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          style={{
                            padding: 10,
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 8,
                            fontSize: 12.5,
                          }}
                        >
                          <div style={{ fontWeight: 700 }}>{alert.title}</div>
                          <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                            {alert.message}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="dashboard-content">
          {/* Summary Cards */}
          <section className="summary-grid" aria-label="Member Summary Metrics">
            <div className="card summary-card">
              <div>
                <div className="summary-label">Credit Balance</div>
                <div className="summary-value">{currentWallet.balance}</div>
              </div>
              <div className="summary-icon">
                <Coins size={20} />
              </div>
            </div>

            <div className="card summary-card">
              <div>
                <div className="summary-label">Active Bookings</div>
                <div className="summary-value">
                  {activeBookingsCount} <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>/ {MAX_ACTIVE_BOOKINGS}</span>
                </div>
              </div>
              <div className="summary-icon">
                <BookOpenCheck size={20} />
              </div>
            </div>

            <div className="card summary-card">
              <div>
                <div className="summary-label">Completed Sessions</div>
                <div className="summary-value">{completedCount}</div>
              </div>
              <div className="summary-icon">
                <CheckCircle2 size={20} />
              </div>
            </div>

            <div className="card summary-card">
              <div>
                <div className="summary-label">Your Skill Offers</div>
                <div className="summary-value">{myOffersCount}</div>
              </div>
              <div className="summary-icon">
                <Award size={20} />
              </div>
            </div>
          </section>

          {/* Active Route Module */}
          <Outlet />
        </main>
      </div>

      {/* Reset Demo Data Confirmation */}
      <ConfirmModal
        isOpen={resetModalOpen}
        title="Reset Demo Data?"
        message="This will restore all 5 demo members, 14 sample skill offers, bookings, ratings, and credit ledger entries back to their initial starting state."
        confirmLabel="Yes, Reset Data"
        onConfirm={() => {
          resetDemoDataAction();
          setResetModalOpen(false);
        }}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
}
