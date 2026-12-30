import '@testing-library/jest-dom/vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from 'vitest';

import CityPage from './CityPage';
import { cityClock } from './lib/cityClock';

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

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  act(() => {
    cityClock.now();
  });
  vi.restoreAllMocks();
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
    expect(
      screen.getByText('Add a subject (3+ characters).'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('A few more words, please (10+ characters).'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/email app/i)).not.toBeInTheDocument();
  });

  test('the contact form rejects invalid name characters before calling fetch', () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(JSON.stringify({ success: true }), { status: 200 }),
      );
    render(<CityPage />);
    fireEvent.change(screen.getByLabelText(/From/i), {
      target: { value: 'Ada 123' },
    });
    fireEvent.change(screen.getByLabelText(/Reply to/i), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Subject/i), {
      target: { value: 'Hello there' },
    });
    fireEvent.change(screen.getByLabelText(/Your letter/i), {
      target: { value: 'This is a valid long enough message.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(
      screen.getByText(
        'Letters, spaces, periods, hyphens, and apostrophes only.',
      ),
    ).toBeInTheDocument();
    const contactCalls = fetchSpy.mock.calls.filter(([url]) =>
      String(url).includes('/contact'),
    );
    expect(contactCalls).toHaveLength(0);
  });

  test('the contact form accepts Unicode accented names and periods', () => {
    render(<CityPage />);
    for (const validName of [
      'José',
      'François',
      'Søren',
      'Dr. Rao',
      "O'Connor",
    ]) {
      fireEvent.change(screen.getByLabelText(/From/i), {
        target: { value: validName },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Send' }));
      expect(
        screen.queryByText(
          'Letters, spaces, periods, hyphens, and apostrophes only.',
        ),
      ).not.toBeInTheDocument();
    }
  });

  test('the contact form sends once while pending, starts scooter, and resets on success', async () => {
    let resolveContact!: (res: Response) => void;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      return new Promise<Response>((resolve) => {
        resolveContact = resolve;
      });
    });

    render(<CityPage />);
    const nameInput = screen.getByLabelText(/From/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Reply to/i) as HTMLInputElement;
    const subjectInput = screen.getByLabelText(/Subject/i) as HTMLInputElement;
    const msgInput = screen.getByLabelText(
      /Your letter/i,
    ) as HTMLTextAreaElement;

    fireEvent.change(nameInput, { target: { value: 'Ada Lovelace' } });
    fireEvent.change(emailInput, { target: { value: 'ada@example.com' } });
    fireEvent.change(subjectInput, { target: { value: 'Engine idea' } });
    fireEvent.change(msgInput, {
      target: { value: 'Would love to collaborate on a project!' },
    });

    const submitBtn = screen.getByRole('button', { name: 'Send' });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);

    const sendingBtn = screen.getByRole('button', { name: 'Sending…' });
    expect(sendingBtn).toBeDisabled();
    expect(
      document.querySelector('.scootlabel')?.getAttribute('data-phase'),
    ).toBe('sending');

    const contactCalls = fetchSpy.mock.calls.filter(([url]) =>
      String(url).includes('/contact'),
    );
    expect(contactCalls).toHaveLength(1);
    expect(JSON.parse(String(contactCalls[0][1]?.body))).toEqual({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      subject: 'Engine idea',
      message: 'Would love to collaborate on a project!',
    });

    resolveContact(
      new Response(JSON.stringify({ success: true, message: 'OK' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          'Your letter is delivered. I will get back to you soon.',
        ),
      ).toBeInTheDocument();
    });
    expect(nameInput.value).toBe('');
    expect(emailInput.value).toBe('');
    expect(subjectInput.value).toBe('');
    expect(msgInput.value).toBe('');
    expect(screen.getByText(/4 left today/)).toBeInTheDocument();
  });

  test('the contact form preserves inputs and shows an error banner on failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      return Promise.resolve(
        new Response(
          JSON.stringify({ success: false, message: 'Server busy' }),
          { status: 500, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    });

    render(<CityPage />);
    const nameInput = screen.getByLabelText(/From/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Reply to/i) as HTMLInputElement;
    const subjectInput = screen.getByLabelText(/Subject/i) as HTMLInputElement;
    const msgInput = screen.getByLabelText(
      /Your letter/i,
    ) as HTMLTextAreaElement;

    fireEvent.change(nameInput, { target: { value: 'Ada Lovelace' } });
    fireEvent.change(emailInput, { target: { value: 'ada@example.com' } });
    fireEvent.change(subjectInput, { target: { value: 'Engine idea' } });
    fireEvent.change(msgInput, {
      target: { value: 'Would love to collaborate on a project!' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => {
      expect(screen.getByText('Server busy')).toBeInTheDocument();
    });
    expect(nameInput.value).toBe('Ada Lovelace');
    expect(subjectInput.value).toBe('Engine idea');
    expect(msgInput.value).toBe('Would love to collaborate on a project!');
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
    expect(
      document.querySelector('.scootlabel')?.getAttribute('data-phase'),
    ).toBe('error');
    expect(screen.queryByText(/left today/)).not.toBeInTheDocument();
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

  test('the footer links to every section, the profiles and the email', () => {
    render(<CityPage />);
    const foot = within(screen.getByRole('navigation', { name: 'Footer' }));
    for (const [id, label] of [
      ['about', 'About'],
      ['work', 'Work'],
      ['contact', 'Contact'],
    ])
      expect(foot.getByRole('link', { name: label })).toHaveAttribute(
        'href',
        `#${id}`,
      );
    expect(foot.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(
      foot.getByRole('link', { name: 'ar.adityarawal@gmail.com' }),
    ).toHaveAttribute('href', 'mailto:ar.adityarawal@gmail.com');
    expect(foot.getByRole('link', { name: /Back to top/ })).toHaveAttribute(
      'href',
      '#top',
    );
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
  test('the metro-map menu links to every section by matching anchor id', () => {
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
    for (const name of names) {
      const id = name.toLowerCase();
      const link = within(nav).getByRole('link', { name });
      expect(link).toHaveAttribute('href', `#${id}`);
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    for (const link of document.querySelectorAll('a[href^="#"]')) {
      const id = link.getAttribute('href')?.slice(1);
      expect(id && document.getElementById(id)).toBeTruthy();
    }
  });

  test('scrolls to the initial URL hash after mount', async () => {
    const scrollIntoView = vi.fn();
    const orig = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    window.history.replaceState(null, '', '#research');
    try {
      render(<CityPage />);
      await waitFor(() => {
        expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' });
      });
      expect(scrollIntoView.mock.instances[0]).toBe(
        document.getElementById('research'),
      );
    } finally {
      window.history.replaceState(null, '', '/');
      Element.prototype.scrollIntoView = orig;
    }
  });

  test('terminal navigation commands scroll to matching section anchors', async () => {
    const scrollIntoView = vi.fn();
    const orig = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      render(<CityPage />);
      const user = userEvent.setup();
      for (const k of ['w', 'o', 'r', 'k'])
        await user.click(screen.getByRole('button', { name: k }));
      await user.click(screen.getByRole('button', { name: 'Enter' }));
      expect(scrollIntoView).toHaveBeenCalled();
      expect(scrollIntoView.mock.instances[0]).toBe(
        document.getElementById('work'),
      );
      expect(window.location.hash).toBe('#work');
    } finally {
      window.history.replaceState(null, '', '/');
      Element.prototype.scrollIntoView = orig;
    }
  });
});
