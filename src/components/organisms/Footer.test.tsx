import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const scrollToSection = vi.hoisted(() => vi.fn());
vi.mock('../../lib/scroll', () => ({ scrollToSection }));

import { LanguageProvider } from '../../contexts/LanguageContext';
import { Footer } from './Footer';

function renderFooter() {
  return render(
    <LanguageProvider>
      <Footer />
    </LanguageProvider>,
  );
}

beforeEach(() => {
  globalThis.localStorage?.clear();
  scrollToSection.mockClear();
});

afterEach(cleanup);

describe('Footer', () => {
  it('renders contentinfo with tagline and copyright year', () => {
    renderFooter();
    expect(screen.getByRole('contentinfo')).toBeTruthy();
    expect(
      screen.getByText('Ingeniero en Sistemas de Información · Cloud, bases de datos, automatización (RPA) y sistemas web'),
    ).toBeTruthy();
    const year = new Date().getFullYear();
    expect(
      screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === `© ${year} Norman Martínez · Todos los derechos reservados`),
    ).toBeTruthy();
  });

  it('lists the 6 section links in the new narrative order and calls scrollToSection', () => {
    renderFooter();
    const nav = screen.getByRole('navigation', { name: 'Navegación del pie de página' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#home',
      '#about',
      '#projects',
      '#approach',
      '#experience',
      '#contact',
    ]);

    fireEvent.click(within(nav).getByRole('link', { name: 'Contacto' }));
    expect(scrollToSection).toHaveBeenCalledWith('contact');
  });

  it('logo navigates back to home', () => {
    renderFooter();
    fireEvent.click(screen.getByRole('link', { name: 'Ir al inicio' }));
    expect(scrollToSection).toHaveBeenCalledWith('home');
  });
});
