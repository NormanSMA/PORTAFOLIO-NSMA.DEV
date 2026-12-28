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

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../contexts/LanguageContext';
import { Projects } from './Projects';

afterEach(cleanup);

describe('Projects: HorizontalReel & ProjectCaseStudy', () => {
  it('renders all 9 projects and opens fullscreen case study with real details', () => {
    render(
      <LanguageProvider>
        <Projects />
      </LanguageProvider>,
    );

    expect(screen.getAllByText('AutoFinOps-NI').length).toBeGreaterThan(0);
    expect(screen.getAllByText('TRACORE').length).toBeGreaterThan(0);
    expect(screen.queryByText(/03\s*\/\s*Proyectos/i)).toBeNull();
    expect(screen.getAllByText('09').length).toBeGreaterThan(0);

    // Open AutoFinOps-NI case study.
    fireEvent.click(screen.getAllByRole('button', { name: /Ver caso: AutoFinOps-NI/i })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Ficha del proyecto' });
    expect(dialog.textContent).toContain('AutoFinOps-NI');
    expect(dialog.textContent).toContain('REFramework');

    // Switch to next project (TRACORE) inside the fullscreen case study.
    fireEvent.click(screen.getByRole('button', { name: /Siguiente proyecto/i }));
    expect(dialog.textContent).toContain('TRACORE');
    expect(dialog.textContent).toContain('Código privado (Cliente / Tesis PCE)');

    // Close the case study.
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog', { name: 'Ficha del proyecto' })).toBeNull();
  });

  it('keeps all external links inside the case study safe', () => {
    render(
      <LanguageProvider>
        <Projects />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Ver caso: EcoPulse/i })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Ficha del proyecto' });
    const links = dialog.querySelectorAll<HTMLAnchorElement>('a[href^="http"]');
    expect(links.length).toBeGreaterThan(0);
    links.forEach((anchor) => {
      expect(anchor.getAttribute('target')).toBe('_blank');
      expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
    });
  });
});
