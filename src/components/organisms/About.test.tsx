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

import { render, screen, cleanup } from '@testing-library/react';
import { LanguageProvider } from '../../contexts/LanguageContext';
import { About } from './About';

function renderAbout(language: 'es' | 'en') {
  return render(
    <LanguageProvider initialLanguage={language}>
      <About />
    </LanguageProvider>,
  );
}

afterEach(() => {
  cleanup();
});

describe('About', () => {
  it('exposes #about linked to its h2 title', () => {
    const { container } = renderAbout('es');
    const section = container.querySelector('section#about');
    const heading = screen.getByRole('heading', { level: 2, name: 'Sobre mí' });

    expect(section?.getAttribute('aria-labelledby')).toBe('about-title');
    expect(heading.id).toBe('about-title');
    expect(screen.queryByText(/02\s*\//)).toBeNull();
    expect(screen.queryByText('UAM · TRACORE')).toBeNull();
  });

  it('renders sticky portrait with lazy loading, intrinsic ratio, and srcset', () => {
    renderAbout('es');
    const photo = screen.getByRole('img', { name: /Retrato de Norman Martínez/ });

    expect(photo.getAttribute('loading')).toBe('lazy');
    expect(photo.getAttribute('decoding')).toBe('async');
    expect(photo.getAttribute('width')).toBe('800');
    expect(photo.getAttribute('height')).toBe('1000');
    expect(photo.getAttribute('srcset')).toContain('/norman_sf-1200w.webp 1200w');
  });

  it('renders tightened factual bio and 3-item hairline strip without invented stats', () => {
    renderAbout('es');

    expect(screen.getByText(/UAM · Egresado/)).toBeTruthy();
    expect(screen.getAllByText(/TRACORE · Aprobada/).length).toBeGreaterThan(0);
    expect(screen.getByText(/SFPC · UiPath · B2/)).toBeTruthy();
    expect(screen.queryByText(/Proyectos Completados/i)).toBeNull();
    expect(screen.queryByText(/Años de Experiencia/i)).toBeNull();
  });

  it('translates cleanly to English', () => {
    renderAbout('en');
    expect(screen.getByRole('heading', { level: 2, name: 'About me' })).toBeTruthy();
    expect(screen.getAllByText(/TRACORE · Approved/).length).toBeGreaterThan(0);
  });
});
