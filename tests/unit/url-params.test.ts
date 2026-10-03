import { describe, it, expect } from 'vitest';
import { encodeDemoParams, decodeDemoParams, buildShareableDemoUrl } from '../../src/lib/demo/url-params';

describe('url-params', () => {
  describe('encodeDemoParams', () => {
    it('encodes parameters safely into a query string', () => {
      const qs = encodeDemoParams({
        service: 'haircut',
        staff: 'ali',
        date: '2026-10-04',
      });
      expect(qs).toBe('?service=haircut&staff=ali&date=2026-10-04');
    });

    it('ignores null, undefined, or empty values', () => {
      const qs = encodeDemoParams({
        service: 'haircut',
        staff: null,
        empty: '',
        slot: undefined,
      });
      expect(qs).toBe('?service=haircut');
    });

    it('returns empty string if all values are empty', () => {
      const qs = encodeDemoParams({ a: null, b: undefined, c: '' });
      expect(qs).toBe('');
    });
  });

  describe('decodeDemoParams', () => {
    it('decodes query string into key-value map', () => {
      const params = decodeDemoParams('?service=haircut&staff=ali&step=2');
      expect(params).toEqual({
        service: 'haircut',
        staff: 'ali',
        step: '2',
      });
    });

    it('handles full URL and parses only query string', () => {
      const params = decodeDemoParams('https://seninmarkan.com/demolar/berber?service=beard');
      expect(params).toEqual({
        service: 'beard',
      });
    });

    it('handles empty query string', () => {
      expect(decodeDemoParams('')).toEqual({});
      expect(decodeDemoParams('?')).toEqual({});
    });
  });

  describe('buildShareableDemoUrl', () => {
    it('combines basePath and encoded params', () => {
      const url = buildShareableDemoUrl('/demolar/berber', { service: 'haircut' });
      expect(url).toBe('/demolar/berber?service=haircut');
    });
  });
});
