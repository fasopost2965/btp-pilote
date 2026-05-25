// ActionButton — bouton terrain 56px min, touch target 48dp
// Utilisé pour toutes les actions principales sur les écrans mobile

import React from 'react';
import { colors, touch } from '../styles/tokens';

interface Props {
  label:    string;
  icon:     string;
  onClick:  () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  fullWidth?: boolean;
}

const variantStyles = {
  primary:   { bg: colors.accent,  text: '#fff' },
  secondary: { bg: colors.grayLight, text: colors.text },
  danger:    { bg: colors.danger,  text: '#fff' },
};

export function ActionButton({ label, icon, onClick, variant = 'primary', disabled = false, fullWidth = false }: Props) {
  const { bg, text } = variantStyles[variant];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
        gap:             10,
        width:           fullWidth ? '100%' : 'auto',
        minHeight:       touch.minHeight,
        padding:         '12px 20px',
        backgroundColor: disabled ? colors.grayLight : bg,
        color:           disabled ? colors.textMuted : text,
        border:          'none',
        borderRadius:    12,
        fontSize:        16,
        fontWeight:      700,
        cursor:          disabled ? 'not-allowed' : 'pointer',
        opacity:         disabled ? 0.6 : 1,
        // Bonne lisibilité en plein soleil
        boxShadow:       disabled ? 'none' : '0 2px 8px rgba(0,0,0,0.15)',
        transition:      'transform 0.1s',
      }}
    >
      <span style={{ fontSize: 22 }}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}
