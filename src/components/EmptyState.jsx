import React from 'react';

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div
      className="card"
      style={{
        padding: '44px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {Icon && (
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--red-bright)',
          }}
        >
          <Icon size={24} />
        </div>
      )}
      <h3 style={{ fontSize: 18 }}>{title}</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 420 }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn btn-primary btn-sm" style={{ marginTop: 6 }}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
