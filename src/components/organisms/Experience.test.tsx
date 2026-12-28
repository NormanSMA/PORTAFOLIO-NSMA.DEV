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
import { skillGroups } from '../../data/skills';
import { Experience } from './Experience';

afterEach(cleanup);

describe('Experience', () => {
  it('exposes #experience with all skills in kinetic bands and hairline education/certs', () => {
    const { container } = render(
      <LanguageProvider>
        <Experience />
      </LanguageProvider>,
    );

    const section = container.querySelector('section#experience');
    expect(section?.getAttribute('aria-labelledby')).toBe('experience-title');
    expect(screen.getByRole('heading', { level: 2, name: 'Formación y stack' })).toBeTruthy();
    expect(screen.queryByText(/05\s*\//)).toBeNull();

    for (const group of skillGroups) {
      for (const skill of group.skills) {
        expect(screen.getAllByText(skill.name).length).toBeGreaterThan(0);
      }
    }

    expect(screen.getByText('Universidad Americana (UAM)')).toBeTruthy();
    expect(screen.getByText('Egresado · Tesis aprobada')).toBeTruthy();
    expect(screen.getByText('Scrum Foundation Professional Certificate (SFPC)')).toBeTruthy();
    expect(screen.getByText('RPA Developer Foundation')).toBeTruthy();
    expect(screen.getByText('B2')).toBeTruthy();
  });

  it('translates cleanly to English', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <Experience />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Education and stack' })).toBeTruthy();
    expect(screen.getByText('Coursework completed · Thesis defended')).toBeTruthy();
  });
});
