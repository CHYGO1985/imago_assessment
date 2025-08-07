import esClient from '@config/elasticsearch';
import { fetchMediaFromES } from '../media.elasticsearch';

jest.mock('@config/elasticsearch', () => ({
  __esModule: true,
  default: {
    search: jest.fn(),
  },
}));

jest.mock('@config/config', () => ({
  __esModule: true,
  default: {
    es: { index: 'test-index' },
  },
}));

const mockedSearch = (esClient as any).search as jest.Mock;

describe('fetchMediaFromES', () => {
  beforeEach(() => {
    mockedSearch.mockReset();
  });

  it('calls esClient.search with match_all when no keyword is provided', async () => {
    const mockHits = [{ _id: '1', _source: { suchtext: 'foo' } }];
    mockedSearch.mockResolvedValue({
      hits: { total: 5, hits: mockHits },
    });

    const result = await fetchMediaFromES('', 1, 10);

    expect(mockedSearch).toHaveBeenCalledWith({
      index: 'test-index',
      from: 0,
      size: 10,
      query: { match_all: {} },
    });
    expect(result.total).toBe(5);
    expect(result.hits).toEqual(mockHits);
  });

  it('calls esClient.search with multi_match when a keyword is provided', async () => {
    const mockHits = [{ _id: '2', _source: { suchtext: 'bar' } }];
    mockedSearch.mockResolvedValue({
      hits: { total: { value: 2, relation: 'eq' }, hits: mockHits },
    });

    const result = await fetchMediaFromES('bar', 2, 5);

    expect(mockedSearch).toHaveBeenCalledWith({
      index: 'test-index',
      from: 5,
      size: 5,
      query: {
        multi_match: {
          query: 'bar',
          fields: ['suchtext'],
          fuzziness: 'AUTO',
        },
      },
    });
    expect(result.total).toBe(2);
    expect(result.hits).toEqual(mockHits);
  });

  it('uses default page and size parameters when not specified', async () => {
    mockedSearch.mockResolvedValue({
      hits: { total: 0, hits: [] },
    });

    await fetchMediaFromES('baz');

    expect(mockedSearch).toHaveBeenCalledWith({
      index: 'test-index',
      from: 0,
      size: 20,
      query: {
        multi_match: {
          query: 'baz',
          fields: ['suchtext'],
          fuzziness: 'AUTO',
        },
      },
    });
  });
});
