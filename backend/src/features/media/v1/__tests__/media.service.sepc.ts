import searchMediaOnElasticsearch from '../media.service';
import { fetchMediaFromES, RawSearchResult } from '../media.elasticsearch';
import mapHitsToMediaItems from '../media.mapper';
import type { MediaItem } from '../media.interface';

jest.mock('../media.elasticsearch', () => ({
  __esModule: true,
  fetchMediaFromES: jest.fn(),
}));
jest.mock('../media.mapper', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mockedFetch = fetchMediaFromES as jest.MockedFunction<
  typeof fetchMediaFromES
>;
const mockedMapper = mapHitsToMediaItems as jest.MockedFunction<
  typeof mapHitsToMediaItems
>;

describe('searchMediaOnElasticsearch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls fetchMediaFromES and mapHitsToMediaItems and returns total and items', async () => {
    const mockResult: RawSearchResult = {
      total: 3,
      hits: [{ _id: '1', _source: { suchtext: 'a' } } as any],
    };
    const mappedItems: MediaItem[] = [
      {
        id: '1',
        title: 't',
        description: 'd',
        date: '2025-07-01',
        thumbnailUrl: 'url',
      },
    ];

    mockedFetch.mockResolvedValue(mockResult);
    mockedMapper.mockReturnValue(mappedItems);

    const result = await searchMediaOnElasticsearch('foo', 2, 5);

    expect(fetchMediaFromES).toHaveBeenCalledWith('foo', 2, 5);
    expect(mapHitsToMediaItems).toHaveBeenCalledWith(mockResult.hits);
    expect(result).toEqual({ total: 3, items: mappedItems });
  });

  it('uses default page and size when none provided', async () => {
    const mockResult: RawSearchResult = { total: 0, hits: [] };
    mockedFetch.mockResolvedValue(mockResult);
    mockedMapper.mockReturnValue([]);

    const result = await searchMediaOnElasticsearch('bar');

    expect(fetchMediaFromES).toHaveBeenCalledWith('bar', 1, 20);
    expect(result).toEqual({ total: 0, items: [] });
  });

  it('propagates errors from fetchMediaFromES', async () => {
    const error = new Error('ES failure');
    mockedFetch.mockRejectedValue(error);

    await expect(searchMediaOnElasticsearch('err')).rejects.toThrow(
      'ES failure',
    );
  });
});
