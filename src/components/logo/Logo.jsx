import React from 'react';

/**
 * Logo de Moneyito: la moneda dorada con guiño.
 * @param {number} size tamaño en px
 * @param {'coin'|'tile'} variant 'coin' = solo la moneda; 'tile' = moneda sobre el cuadrado verde (ícono de app)
 * @param {string} [title] texto accesible; sin title es decorativo
 */
export default function Logo({ size = 40, variant = 'coin', title }) {
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" {...a11y}>
      {variant === 'tile' && <rect width="64" height="64" rx="15" fill="#12B76A" />}
      <g transform={variant === 'tile' ? 'translate(9.6 9.6) scale(0.7)' : undefined}>
        <circle cx="33.5" cy="34" r="25" fill="#E8A317" />
        <circle cx="32" cy="32" r="25" fill="#FFC93C" />
        <circle cx="32" cy="32" r="20" fill="none" stroke="#FFE08A" strokeWidth="2.4" strokeDasharray="2.2 2.6" />
        <path d="M16.5 23 A18 18 0 0 1 26.5 14.5" fill="none" stroke="#FFF3C2" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="24.5" cy="29" rx="4.6" ry="5.6" fill="#0A5C3B" />
        <circle cx="26.1" cy="26.7" r="1.8" fill="#fff" />
        <path d="M35.5 30 Q39.5 25.5 43.5 30" fill="none" stroke="#0A5C3B" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="19.5" cy="37" r="3.2" fill="#FF8A5B" opacity="0.8" />
        <circle cx="44.5" cy="37" r="3.2" fill="#FF8A5B" opacity="0.8" />
        <path d="M25.5 38 Q32 45 38.5 38" fill="none" stroke="#0A5C3B" strokeWidth="3.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
