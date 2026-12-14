import React from 'react';

export function RollNumberBadge({ compact = false }) {
  return (
    <span className="roll-badge" aria-label="College Roll Number 110">
      <span className="roll-badge-dot" aria-hidden="true" />
      {compact ? 'Roll No: 110' : 'College Roll Number: 110'}
    </span>
  );
}
