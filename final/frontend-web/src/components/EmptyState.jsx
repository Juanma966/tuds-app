import React from 'react';

export default function EmptyState({ message, actionLabel, onAction }) {
  return (
    <div className="empty">
      <h3>{message}</h3>
      {actionLabel && onAction && (
        <button className="btn btn-primary" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}
