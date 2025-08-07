import { splitTitleDescription, buildThumbnailUrl } from 'common/utils/media';
import type { SearchHit } from '@elastic/elasticsearch/lib/api/types';
import mapHitsToMediaItems from '../media.mapper';
import type { MediaSource, MediaItem } from '../media.interface';

// Mock utility functions
jest.mock('common/utils/media', () => ({
  splitTitleDescription: jest.fn(),
  buildThumbnailUrl: jest.fn(),
}));

const mockedSplit = splitTitleDescription as jest.MockedFunction<
  typeof splitTitleDescription
>;
const mockedBuildUrl = buildThumbnailUrl as jest.MockedFunction<
  typeof buildThumbnailUrl
>;

describe('mapHitsToMediaItems', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('maps a full hit to a MediaItem correctly', () => {
    const src: MediaSource = {
      bildnummer: '123',
      datum: '2025-07-01',
      suchtext: 'MyTitle - MyDescription',
      fotografen: 'John Doe',
      hoehe: '800',
      breite: '600',
      db: 'media-db',
    };
    const hit: SearchHit<MediaSource> = {
      _id: 'ignored-id',
      _index: 'idx',
      _source: src,
      _score: 1,
    } as any;

    mockedSplit.mockReturnValue({
      title: 'MyTitle',
      description: 'MyDescription',
    });
    mockedBuildUrl.mockReturnValue('http://thumb/123');

    const items = mapHitsToMediaItems([hit]);

    expect(items).toHaveLength(1);
    const item: MediaItem = items[0];
    expect(item.id).toBe('123');
    expect(item.title).toBe('MyTitle');
    expect(item.description).toBe('MyDescription');
    expect(item.date).toBe('2025-07-01');
    expect(item.photographer).toBe('John Doe');
    expect(item.width).toBe(600);
    expect(item.height).toBe(800);
    expect(item.thumbnailUrl).toBe('http://thumb/123');
    expect(splitTitleDescription).toHaveBeenCalledWith(
      'MyTitle - MyDescription',
    );
    expect(buildThumbnailUrl).toHaveBeenCalledWith('media-db', '123');
  });

  it('uses hit._id when src.bildnummer is missing', () => {
    const src: MediaSource = {
      datum: '2025-07-01',
      suchtext: 'TitleOnly',
      db: 'db',
    };
    const hit: SearchHit<MediaSource> = {
      _id: 'hit-id',
      _index: 'idx',
      _source: src,
      _score: 1,
    } as any;

    mockedSplit.mockReturnValue({ title: 'Title', description: '' });
    mockedBuildUrl.mockReturnValue('url');

    const items = mapHitsToMediaItems([hit]);
    expect(items[0].id).toBe('hit-id');
    expect(splitTitleDescription).toHaveBeenCalledWith('TitleOnly');
    expect(buildThumbnailUrl).toHaveBeenCalledWith('db', 'hit-id');
  });

  it('omits items when _source is null or undefined', () => {
    const hits: Array<SearchHit<MediaSource> | null | undefined> = [
      { _id: '1', _source: null } as any,
      { _id: '2', _source: undefined } as any,
    ];

    const items = mapHitsToMediaItems(hits as any);
    expect(items).toHaveLength(0);
  });

  it('parses numeric width/height only when present', () => {
    const src: MediaSource = {
      bildnummer: '456',
      datum: '2025-07-02',
      suchtext: '',
      breite: undefined,
      hoehe: undefined,
      db: 'db2',
    };
    const hit: SearchHit<MediaSource> = {
      _id: '456',
      _index: 'idx',
      _source: src,
      _score: 1,
    } as any;

    mockedSplit.mockReturnValue({ title: '', description: '' });
    mockedBuildUrl.mockReturnValue('url2');

    const items = mapHitsToMediaItems([hit]);
    expect(items[0].width).toBeUndefined();
    expect(items[0].height).toBeUndefined();
  });
});
