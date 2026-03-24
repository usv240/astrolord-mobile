/**
 * Design tokens — mirrors the Tailwind cosmic theme from the web app.
 * Update both here and in tailwind.config.js when changing brand colors.
 */
export const colors = {
  // Backgrounds
  bgDark: '#0f0a1e',
  bgCard: '#1a1035',
  bgBorder: '#2d1f5e',

  // Brand
  primary: '#6366f1',       // indigo-500
  primaryLight: '#818cf8',  // indigo-400
  accent: '#a78bfa',        // violet-400
  secondary: '#ec4899',     // pink-500

  // Text
  textPrimary: '#f1f5f9',
  textMuted: '#94a3b8',
  textSubtle: '#64748b',

  // Status
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',

  // Gradients (use with LinearGradient)
  gradientStart: '#6366f1',
  gradientEnd: '#8b5cf6',
} as const;
