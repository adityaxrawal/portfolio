import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, test } from 'vitest';

import CityPage from './CityPage';

/** A canvas context whose methods do nothing, for jsdom. */
const fakeContext = () =>
  new Proxy({} as Record<string | symbol, unknown>, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === 'getImageData')
        return (_x: number, _y: number, w: number, h: number) => ({
          data: new Uint8ClampedArray(w * h * 4),
        });
      if (prop === 'measureText')
        return (s: string) => ({ width: s.length * 9 });
      return () => undefined;
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = (() =>
    fakeContext()) as unknown as HTMLCanvasElement['getContext'];
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.assign(window, {
    ResizeObserver: Observer,
    IntersectionObserver: Observer,
  });
  window.matchMedia = ((q: string) => ({
    matches: false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement,
  ) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

describe('8-bit Bengaluru page', () => {
  test('renders every section', () => {
    render(<CityPage />);
    for (const name of [
      'About',
      'Work',
      'Projects',
      'Research',
      'Skills',
      'Get in touch',
    ])
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
  });

  test('the on-screen keyboard types into the terminal', async () => {
    render(<CityPage />);
    const user = userEvent.setup();
    for (const k of ['w', 'h', 'o', 'a', 'm', 'i'])
      await user.click(screen.getByRole('button', { name: k }));
    await user.click(screen.getByRole('button', { name: 'Enter' }));
    expect(screen.getByRole('log')).toHaveTextContent(
      'Product Engineer II at MathCo',
    );
  });

  test('the bookshelf pulls out a clicked book', async () => {
    render(<CityPage />);
    const user = userEvent.setup();
    const ross = screen.getByRole('radio', {
      name: 'A First Course in Probability by Sheldon Ross',
    });
    expect(ross).toHaveAttribute('aria-checked', 'false');
    await user.click(ross);
    expect(ross).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{ArrowRight}');
    expect(
      screen.getByRole('radio', {
        name: 'Fifty Challenging Problems in Probability by Frederick Mosteller',
      }),
    ).toHaveFocus();
  });

  test('the contact form explains what is missing', () => {
    render(<CityPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('Tell me your name.')).toBeInTheDocument();
    expect(screen.getByText('That email looks off.')).toBeInTheDocument();
  });

  test('the robot is the default buddy and the footer switch swaps it', async () => {
    localStorage.removeItem('buddy');
    render(<CityPage />);
    const user = userEvent.setup();
    await user.click(
      screen.getByRole('button', {
        name: 'Cursor buddy is the robot. Switch to the squirrel',
      }),
    );
    expect(localStorage.getItem('buddy')).toBe('squirrel');
    await user.click(
      screen.getByRole('button', {
        name: 'Cursor buddy is the squirrel. Switch to the robot',
      }),
    );
    expect(localStorage.getItem('buddy')).toBe('robot');
  });

  test('the buddy icons pick a buddy directly', async () => {
    localStorage.removeItem('buddy');
    render(<CityPage />);
    const user = userEvent.setup();
    const squirrel = screen.getByRole('button', { name: 'Use the squirrel' });
    expect(squirrel).toHaveAttribute('aria-pressed', 'false');
    await user.click(squirrel);
    expect(squirrel).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('buddy')).toBe('squirrel');
  });

  test('the time bar starts live and scrubbing leaves live time', () => {
    render(<CityPage />);
    expect(screen.queryByRole('button', { name: 'Now' })).toBeNull();
    fireEvent.change(screen.getByLabelText('Time in Bengaluru'), {
      target: { value: '720' },
    });
    expect(screen.getByText('12:00 PM')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Now' })).toBeInTheDocument();
  });

  test('the moka pot starts at 2 to 4 cups and the button adds one', async () => {
    render(<CityPage />);
    const read = () =>
      Number(screen.getByText(/cups? brewed/).textContent?.split(' ')[0]);
    const start = read();
    expect(start).toBeGreaterThanOrEqual(2);
    expect(start).toBeLessThanOrEqual(4);
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Brew a moka pot' }));
    expect(read()).toBe(start + 1);
  });

  test('the ledger command prints the research results', async () => {
    render(<CityPage />);
    const user = userEvent.setup();
    for (const k of ['l', 'e', 'd', 'g', 'e', 'r'])
      await user.click(screen.getByRole('button', { name: k }));
    await user.click(screen.getByRole('button', { name: 'Enter' }));
    expect(screen.getByRole('log')).toHaveTextContent('MOM 12-1');
    expect(screen.getByRole('log')).toHaveTextContent('failed after costs');
  });
  test('the metro-map menu links to every section', () => {
    render(<CityPage />);
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    const names = [
      'About',
      'Work',
      'Projects',
      'Research',
      'Skills',
      'Contact',
    ];
    for (const name of names)
      expect(within(nav).getByRole('link', { name })).toBeInTheDocument();
  });
});
