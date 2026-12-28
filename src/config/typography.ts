// Sizes are arbitrary length classes over the --text-* tokens, not custom fontSize keys,
// because tailwind-merge reads an unknown text-* class as a color and drops it in cn().
// Headings use Sora; every other role uses DM Sans. Color is never part of a role: add it with cn().

const display =
  'font-display font-bold text-balance text-[length:var(--text-display)] leading-[var(--leading-display)] tracking-[var(--tracking-tight)]';
const h1 =
  'font-display font-bold text-balance text-[length:var(--text-h1)] leading-[var(--leading-display)] tracking-[var(--tracking-tight)]';
const h2 =
  'font-display font-bold text-balance text-[length:var(--text-h2)] leading-[var(--leading-heading)] tracking-[var(--tracking-tight)]';
const h3 =
  'font-display font-semibold text-balance text-[length:var(--text-h3)] leading-[var(--leading-title)]';
const h4 = 'font-display font-semibold text-[length:var(--text-h4)] leading-[var(--leading-title)]';
const h5 = 'font-display font-medium text-[length:var(--text-h5)] leading-[var(--leading-title)]';
const bodyLarge = 'font-body font-normal text-[length:var(--text-lead)] leading-[var(--leading-body)]';
const body = 'font-body font-normal text-[length:var(--text-body)] leading-[var(--leading-body)]';
const bodySmall = 'font-body font-normal text-[length:var(--text-body-sm)] leading-[var(--leading-body)]';
const caption = 'font-body font-normal text-[length:var(--text-caption)] leading-[var(--leading-meta)]';
const eyebrow = 'font-display font-medium text-sm';
const meta = 'font-body font-medium text-[length:var(--text-caption)] leading-[var(--leading-meta)]';
const numeral =
  'font-display font-bold tabular-nums text-[length:var(--text-numeral)] leading-[var(--leading-display)] tracking-[var(--tracking-tight)]';

const poster =
  'font-display text-[clamp(3.15rem,11.2vw,9.75rem)] font-bold leading-[0.88] tracking-[-0.055em] uppercase';
const displaySection =
  'font-display text-[clamp(2.25rem,6.5vw,5.25rem)] font-semibold leading-[0.94] tracking-[-0.04em]';
const editorialRow =
  'font-display text-[clamp(1.4rem,3.1vw,2.65rem)] font-semibold leading-[1.08] tracking-[-0.03em]';
const monoLabel = 'font-mono text-[11px] uppercase tracking-[0.18em]';

export const typography = {
  poster,
  displaySection,
  editorialRow,
  monoLabel,
  display,
  h1,
  h2,
  h3,
  h4,
  h5,
  bodyLarge,
  body,
  bodySmall,
  caption,
  eyebrow,
  meta,
  numeral,

  // Legacy aliases for components not yet rewritten; new code uses the keys above.
  sectionTitle: h1,
  sectionSubtitle: bodyLarge,
  cardTitle: h3,
  cardSubtitle: h4,
  secondary: bodySmall,
  small: caption,
  tag: eyebrow,
  statsNumber: numeral,
} as const;
