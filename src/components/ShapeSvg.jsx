import React from 'react';

export function BrightBridgeLogo({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="BrightBridge logo"
      style={{ flexShrink: 0 }}
    >
      <rect width="64" height="64" rx="16" fill="#E8F4FD" stroke="#B7D7F2" strokeWidth="2" />
      <path d="M10 44 C18 22, 46 22, 54 44" fill="none" stroke="#2667A8" strokeWidth="6" strokeLinecap="round" />
      <path d="M18 44 C24 30, 40 30, 46 44" fill="none" stroke="#E8913A" strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="18" r="6" fill="#F2B824" />
      <rect x="8" y="42" width="48" height="6" rx="3" fill="#2E8B67" />
    </svg>
  );
}

export default function ShapeSvg({ shapeId, size = 120, fill, stroke, label }) {
  const s = shapeId;
  const f = fill || '#3B82C4';
  const st = stroke || '#1E4E7D';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label || `${s} shape`}
      style={{ margin: '0 auto' }}
    >
      {s === 'circle' && <circle cx="60" cy="60" r="46" fill={f} stroke={st} strokeWidth="6" />}
      {s === 'square' && <rect x="18" y="18" width="84" height="84" rx="6" fill={f} stroke={st} strokeWidth="6" />}
      {s === 'triangle' && <polygon points="60,14 106,102 14,102" fill={f} stroke={st} strokeWidth="6" strokeLinejoin="round" />}
      {s === 'rectangle' && <rect x="10" y="30" width="100" height="60" rx="6" fill={f} stroke={st} strokeWidth="6" />}
      {s === 'star' && (
        <polygon
          points="60,12 74,43 108,46 82,69 90,103 60,85 30,103 38,69 12,46 46,43"
          fill={f}
          stroke={st}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
