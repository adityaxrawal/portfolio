import { describe, expect, test } from 'vitest';

import {
  canonicalPath,
  getLegacyRedirectPath,
  isPlainLeftClick,
  isSpaHref,
  parseRoute,
  routeKey,
  safeDecodeSegment,
} from './router';

describe('app router', () => {
  test('parses city and notes routes accurately', () => {
    expect(parseRoute('/')).toEqual({ kind: 'city', hash: '' });
    expect(parseRoute('/', '#research')).toEqual({
      kind: 'city',
      hash: '#research',
    });
    expect(parseRoute('/notes')).toEqual({
      kind: 'notes',
      slug: null,
      hash: '',
    });
    expect(parseRoute('/notes/')).toEqual({
      kind: 'notes',
      slug: null,
      hash: '',
    });
    expect(parseRoute('/notes/index.html')).toEqual({
      kind: 'notes',
      slug: null,
      hash: '',
    });
    expect(parseRoute('/notes/dinero-local-first')).toEqual({
      kind: 'notes',
      slug: 'dinero-local-first',
      hash: '',
    });
    expect(parseRoute('/notes/dinero-local-first.html', '#egress')).toEqual({
      kind: 'notes',
      slug: 'dinero-local-first',
      hash: '#egress',
    });
  });

  test('normalizes legacy /writing URLs without losing slug or hash', () => {
    expect(getLegacyRedirectPath('/writing')).toBe('/notes');
    expect(getLegacyRedirectPath('/writing/')).toBe('/notes');
    expect(getLegacyRedirectPath('/writing/index.html')).toBe('/notes');
    expect(getLegacyRedirectPath('/writing/intraday-momentum-costs.html')).toBe(
      '/notes/intraday-momentum-costs',
    );
    expect(getLegacyRedirectPath('/notes')).toBeNull();
    expect(
      parseRoute('/writing/intraday-momentum-costs.html', '#gates'),
    ).toEqual({
      kind: 'notes',
      slug: 'intraday-momentum-costs',
      hash: '#gates',
    });
  });

  test('handles malformed percent-encoding without throwing', () => {
    expect(safeDecodeSegment('%E0%A4%A')).toBe('%E0%A4%A');
    expect(parseRoute('/notes/%E0%A4%A')).toEqual({
      kind: 'notes',
      slug: '%E0%A4%A',
      hash: '',
    });
  });

  test('builds canonical paths and stable route keys', () => {
    expect(canonicalPath({ kind: 'city', hash: '' })).toBe('/');
    expect(canonicalPath({ kind: 'notes', slug: null, hash: '' })).toBe(
      '/notes',
    );
    expect(
      canonicalPath({ kind: 'notes', slug: 'dinero-local-first', hash: '' }),
    ).toBe('/notes/dinero-local-first');
    expect(routeKey({ kind: 'city', hash: '#about' })).toBe('city');
    expect(routeKey({ kind: 'notes', slug: null, hash: '' })).toBe(
      'notes:index',
    );
    expect(routeKey({ kind: 'notes', slug: 'abc', hash: '' })).toBe(
      'notes:abc',
    );
  });

  test('identifies plain left clicks and SPA-managed hrefs', () => {
    expect(
      isPlainLeftClick({
        button: 0,
        metaKey: false,
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        defaultPrevented: false,
      }),
    ).toBe(true);
    expect(
      isPlainLeftClick({
        button: 0,
        metaKey: true,
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        defaultPrevented: false,
      }),
    ).toBe(false);
    expect(
      isPlainLeftClick({
        button: 1,
        metaKey: false,
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        defaultPrevented: false,
      }),
    ).toBe(false);

    expect(isSpaHref('/')).toBe(true);
    expect(isSpaHref('/#research')).toBe(true);
    expect(isSpaHref('/notes')).toBe(true);
    expect(isSpaHref('/notes/dinero-local-first')).toBe(true);
    expect(isSpaHref('/reports/vanta-nifty500.html')).toBe(false);
    expect(isSpaHref('/projects/dinero.html')).toBe(false);
    expect(isSpaHref('mailto:ar.adityarawal@gmail.com')).toBe(false);
    expect(isSpaHref('https://github.com/adityaxrawal')).toBe(false);
    expect(isSpaHref('#cost-model')).toBe(false);
  });
});
