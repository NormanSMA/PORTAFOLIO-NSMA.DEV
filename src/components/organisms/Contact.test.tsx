import { describe, it, expect, afterEach, vi } from 'vitest';

vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

import { render, screen, cleanup, within } from '@testing-library/react';
import { LanguageProvider } from '../../contexts/LanguageContext';
import { translations } from '../../i18n/translations';
import { Contact } from './Contact';

afterEach(cleanup);

const es = translations.es.contact;
const en = translations.en.contact;

function renderContact(language: 'es' | 'en' = 'es') {
  return render(
    <LanguageProvider initialLanguage={language}>
      <Contact />
    </LanguageProvider>,
  );
}

describe('Contact', () => {
  it('exposes #contact linked to its poster h2 heading', () => {
    const { container } = renderContact();
    const section = container.querySelector('section#contact');
    const heading = screen.getByRole('heading', { level: 2 });

    expect(section?.getAttribute('aria-labelledby')).toBe('contact-title');
    expect(heading.id).toBe('contact-title');
    expect(heading.textContent).toContain(es.ctaLine1);
    expect(heading.textContent).toContain(es.ctaLine2);
  });

  it('shows availability and direct email link without redundant 06 eyebrow', () => {
    renderContact();
    expect(screen.getByText(es.description)).toBeTruthy();
    expect(screen.getByText(es.availability)).toBeTruthy();
    expect(screen.queryByText(/06\s*\//)).toBeNull();
    expect(screen.getAllByRole('link', { name: /norman\.martinez003@gmail\.com/i }).length).toBeGreaterThan(0);
  });

  it('lists GitHub, LinkedIn, and Email hairline channel rows with safe external attributes and no numeric prefixes', () => {
    renderContact();
    const list = screen.getByRole('list', { name: es.channels.label });
    const links = within(list).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      'https://github.com/NormanSMA',
      'https://www.linkedin.com/in/norman-martinez',
      'mailto:norman.martinez003@gmail.com',
    ]);
    expect(within(list).queryByText('01')).toBeNull();
    expect(within(list).queryByText('02')).toBeNull();
    expect(within(list).queryByText('03')).toBeNull();
    for (const ext of links.slice(0, 2)) {
      expect(ext.getAttribute('target')).toBe('_blank');
      expect(ext.getAttribute('rel')).toBe('noopener noreferrer');
    }
    expect(links[2].getAttribute('target')).toBeNull();
  });

  it('translates cleanly to English', () => {
    renderContact('en');
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.textContent).toContain(en.ctaLine1);
    expect(heading.textContent).toContain(en.ctaLine2);
    expect(screen.getByText(en.availability)).toBeTruthy();
  });
});
