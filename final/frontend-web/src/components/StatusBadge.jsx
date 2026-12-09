import React from 'react';

export default function StatusBadge({ status }) {
  const colors = {
    activo: 'green', completada: 'green',
    inactivo: 'red', cancelada: 'red',
    pendiente: 'yellow',
  };
  return <span className={`badge badge-${colors[status] || 'gray'}`}>{status}</span>;
}
