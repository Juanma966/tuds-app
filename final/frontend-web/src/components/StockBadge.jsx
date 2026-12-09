import React from 'react';

export default function StockBadge({ stock }) {
  if (stock <= 0) return <span className="badge badge-red">Sin stock</span>;
  if (stock <= 10) return <span className="badge badge-yellow">{stock} uds</span>;
  return <span className="badge badge-green">{stock} uds</span>;
}
