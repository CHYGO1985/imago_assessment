import {
  padMediaId,
  mapDbValue,
  buildThumbnailUrl,
  splitTitleDescription,
} from '../media';

jest.mock('../../../config/config', () => ({
  __esModule: true,
  default: {
    es: {
      thumbnailBaseUrl: 'http://example.com',
      thumbnailSize: 's',
    },
  },
}));

describe('media utils', () => {
  describe('padMediaId', () => {
    it('pads id to 10 characters with leading zeros', () => {
      expect(padMediaId('123')).toBe('0000000123');
    });

    it('returns original when length >= 10', () => {
      const id10 = '1234567890';
      expect(padMediaId(id10)).toBe(id10);

      const id11 = '12345678901';
      expect(padMediaId(id11)).toBe(id11);
    });
  });

  describe('mapDbValue', () => {
    it('returns "st" for "stock"', () => {
      expect(mapDbValue('stock')).toBe('st');
    });

    it('returns default "sp" for other values', () => {
      expect(mapDbValue('foo')).toBe('sp');
      expect(mapDbValue('')).toBe('sp');
    });
  });

  describe('buildThumbnailUrl', () => {
    it('builds correct URL for given db and id', () => {
      const url = buildThumbnailUrl('stock', '123');
      expect(url).toBe('http://example.com/bild/st/0000000123/s.jpg');
    });

    it('uses default db code when db is empty', () => {
      const url = buildThumbnailUrl('', '1');
      expect(url).toBe('http://example.com/bild/sp/0000000001/s.jpg');
    });
  });

  describe('splitTitleDescription', () => {
    it('splits title and description when separator exists', () => {
      const result = splitTitleDescription('Title 111 - Description 222');
      expect(result).toEqual({
        title: 'Title 111',
        description: 'Description 222',
      });
    });

    it('handles missing separator', () => {
      const result = splitTitleDescription('SingleTitle');
      expect(result).toEqual({ title: 'SingleTitle', description: '' });
    });

    it('handles undefined fullText', () => {
      const result = splitTitleDescription(undefined);
      expect(result).toEqual({ title: '—', description: '' });
    });

    it('splits with custom separator', () => {
      const result = splitTitleDescription('Foo--Bar', '--');
      expect(result).toEqual({ title: 'Foo', description: 'Bar' });
    });
  });
});
