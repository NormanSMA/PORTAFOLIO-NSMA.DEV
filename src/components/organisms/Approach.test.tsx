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

import { cleanup, render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../contexts/LanguageContext';
import { Approach } from './Approach';

afterEach(cleanup);

describe('Approach', () => {
  it('renders #approach with 3 monumental hairline service rows and 4 process steps', () => {
    const { container } = render(
      <LanguageProvider>
        <Approach />
      </LanguageProvider>,
    );

    const section = container.querySelector('section#approach');
    expect(section?.getAttribute('aria-labelledby')).toBe('approach-title');
    expect(screen.getByRole('heading', { level: 2, name: 'Qué hago' })).toBeTruthy();

    expect(container.querySelectorAll('[data-service-row]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-row-index]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-process-step]')).toHaveLength(4);
    expect(screen.queryByText(/04\s*\//)).toBeNull();
    expect(screen.queryByText('01 — 04')).toBeNull();
    expect(screen.getByText('01')).toBeTruthy();
    expect(screen.getByText('04')).toBeTruthy();
    expect(screen.getByText('Automatización RPA y datos')).toBeTruthy();
    expect(screen.getByText('Sistemas y aplicaciones web')).toBeTruthy();
    expect(screen.getByText('Cloud, contenedores y operación')).toBeTruthy();
  });

  it('translates cleanly to English', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <Approach />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'What I do' })).toBeTruthy();
    expect(screen.getByText('RPA automation & data')).toBeTruthy();
    expect(screen.getByText('Discovery')).toBeTruthy();
  });
});
