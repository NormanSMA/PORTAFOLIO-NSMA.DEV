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

const scrollToSection = vi.hoisted(() => vi.fn());
vi.mock('../../lib/scroll', () => ({ scrollToSection }));

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../contexts/LanguageContext';
import { Hero } from './Hero';

afterEach(() => {
  cleanup();
  scrollToSection.mockClear();
});

describe('Hero', () => {
  it('renders single monumental h1 containing Norman Martínez and core metadata', () => {
    const { container } = render(
      <LanguageProvider>
        <Hero />
      </LanguageProvider>,
    );

    const section = container.querySelector('section#home');
    expect(section).toBeTruthy();
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent?.replace(/\s+/g, ' ').trim()).toBe('Norman Martínez');
    expect(screen.getByText('Ingeniero en Sistemas de Información')).toBeTruthy();
    expect(screen.getByText('Disponible para empleo · Managua o remoto')).toBeTruthy();
    expect(container.querySelector('[data-hero-top]')).toBeNull();
    expect(screen.queryByText(/01\s*\/\s*06/)).toBeNull();
  });

  it('CTA navigates smoothly to #projects', () => {
    render(
      <LanguageProvider>
        <Hero />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole('link', { name: /Ver proyectos/i }));
    expect(scrollToSection).toHaveBeenCalledWith('projects');
  });

  it('translates cleanly to English', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <Hero />
      </LanguageProvider>,
    );

    expect(screen.getByText('Information Systems Engineer')).toBeTruthy();
    expect(screen.getByRole('link', { name: /View projects/i })).toBeTruthy();
  });
});
