import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { LanguageProvider } from '../../../contexts/LanguageContext';
import { getProjects } from '../../../data/projects';
import { translations } from '../../../i18n/translations';
import { ProjectFicha } from './ProjectFicha';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// The reserve mounts only from md up, so each test states the width it simulates.
function stubWidth(isMdUp: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('min-width: 768px') ? isMdUp : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));
}

const translateEs = (key: string) => {
  const value = key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], translations.es);
  return typeof value === 'string' ? value : key;
};

const projects = getProjects(translateEs);

function renderFicha(activeIndex: number) {
  const view = (index: number) => (
    <LanguageProvider>
      <ProjectFicha projects={projects} activeIndex={index} />
    </LanguageProvider>
  );
  const result = render(view(activeIndex));
  return { ...result, show: (index: number) => result.rerender(view(index)) };
}

const region = () => screen.getByRole('region', { name: 'Ficha del proyecto' });
const enterBlock = () => region().querySelector('.ficha-enter') as HTMLElement;

describe('ProjectFicha', () => {
  it('es una region sin caja propia, de ancho acotado y con anuncio breve aria-live', () => {
    renderFicha(0);

    expect(region().getAttribute('aria-live')).toBeNull();
    const live = region().querySelector('[aria-live="polite"]');
    expect(live).not.toBeNull();
    expect(live?.className).toContain('sr-only');
    expect(live?.textContent).toContain('AutoFinOps-NI');
    expect(region().className).toContain('max-w-4xl');
    expect(region().className).not.toMatch(/\b(border|bg-|p-card|shadow)/);
  });

  it('muestra solo la ficha del proyecto activo para la tecnologia de apoyo', () => {
    renderFicha(5);

    const titles = screen.getAllByRole('heading', { level: 3 });
    expect(titles.map((title) => title.textContent)).toEqual(['Turno']);
  });

  it('cambia de ficha al cambiar el proyecto activo y reinicia la entrada', () => {
    const { show } = renderFicha(0);
    const first = enterBlock();
    expect(first.className).toContain('ficha-enter');

    show(4);

    expect(screen.getByRole('heading', { level: 3, name: 'ClaudeHub' })).toBeTruthy();
    expect(enterBlock()).not.toBe(first);
    expect(region().querySelector('[aria-live="polite"]')?.textContent).toContain('ClaudeHub');
  });

  it('no monta las 9 copias ocultas de reserva ni en movil ni en escritorio', () => {
    stubWidth(false);
    const { unmount } = renderFicha(0);
    expect(region().querySelectorAll('[aria-hidden="true"][inert]')).toHaveLength(0);
    unmount();

    stubWidth(true);
    renderFicha(0);
    expect(region().querySelectorAll('[aria-hidden="true"][inert]')).toHaveLength(0);
  });
});
