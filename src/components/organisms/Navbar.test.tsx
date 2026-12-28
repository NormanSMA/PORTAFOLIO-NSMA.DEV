import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const scrollToSection = vi.hoisted(() => vi.fn());
const setSmoothScrollPaused = vi.hoisted(() => vi.fn());
vi.mock('../../lib/scroll', () => ({ scrollToSection, setSmoothScrollPaused }));

import { LanguageProvider } from '../../contexts/LanguageContext';
import { Navbar } from './Navbar';

function renderNavbar(language: 'es' | 'en' = 'es') {
  return render(
    <LanguageProvider initialLanguage={language}>
      <Navbar />
    </LanguageProvider>,
  );
}

beforeEach(() => {
  globalThis.localStorage?.clear();
  scrollToSection.mockClear();
  setSmoothScrollPaused.mockClear();
});

afterEach(cleanup);

describe('Navbar: editorial header & fullscreen curtain menu', () => {
  it('renders logo, clean active section label, language switch, and menu toggle button', () => {
    renderNavbar('es');
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toBeTruthy();
    const chapter = screen.getByLabelText('Capítulo');
    expect(chapter.textContent?.trim()).toBe('Inicio');
    expect(screen.getByRole('button', { name: /EN, cambiar idioma/ })).toBeTruthy();
    const menuBtn = screen.getByRole('button', { name: 'Abrir menú' });
    expect(menuBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens fullscreen curtain menu with all 6 sections in order and closes on Escape or link click', () => {
    renderNavbar('es');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }));

    const dialog = screen.getByRole('dialog', { name: 'Menú' });
    expect(dialog.hidden).toBe(false);
    expect(setSmoothScrollPaused).toHaveBeenCalledWith(true);

    const nav = within(dialog).getByRole('navigation', { name: 'Navegación principal' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '#home',
      '#about',
      '#projects',
      '#approach',
      '#experience',
      '#contact',
    ]);
    expect(links.map((l) => l.textContent?.trim())).toEqual([
      'Inicio',
      'Sobre mí',
      'Proyectos',
      'Qué hago',
      'Formación',
      'Contacto',
    ]);

    fireEvent.click(within(nav).getByRole('link', { name: 'Proyectos' }));
    expect(scrollToSection).toHaveBeenCalledWith('projects');
    expect(dialog.hidden).toBe(true);

    // Reopen and close with Escape.
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }));
    expect(dialog.hidden).toBe(false);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(dialog.hidden).toBe(true);
  });

  it('toggles language between ES and EN', () => {
    renderNavbar('es');
    fireEvent.click(screen.getByRole('button', { name: /EN, cambiar idioma/ }));
    expect(screen.getByRole('button', { name: /ES, switch language/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeTruthy();
  });
});
