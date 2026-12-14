import React from 'react';
import { ArrowLeftRight } from 'lucide-react';

export function BrandLogo({ showTagline = false, size = 'md' }) {
  const iconBoxSize = size === 'sm' ? 32 : 38;
  const titleSize = size === 'sm' ? 18 : 20;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 11 }}>
      <div
        style={{
          width: iconBoxSize,
          height: iconBoxSize,
          borderRadius: 10,
          background: 'linear-gradient(135deg, #D71920 0%, #9E1116 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(215, 25, 32, 0.32)',
          flexShrink: 0,
        }}
      >
        <ArrowLeftRight size={size === 'sm' ? 17 : 20} color="#FFFFFF" strokeWidth={2.4} />
      </div>
      <div>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: titleSize,
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
          }}
        >
          Skill<span style={{ color: 'var(--red-bright)' }}>Swap</span>
        </div>
        {showTagline && (
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
            Teach One. Learn One. Grow Together.
          </div>
        )}
      </div>
    </div>
  );
}
