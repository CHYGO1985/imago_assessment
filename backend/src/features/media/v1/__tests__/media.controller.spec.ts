// media.controller.test.ts
import { Request, Response, NextFunction } from 'express';
import mediaSearchHandler from '../media.controller';
import searchMediaOnElasticsearch from '../media.service';
import { MediaItem } from '../media.interface';

// Mock the search service
jest.mock('../media.service', () => ({
  __esModule: true,
  default: jest.fn(),
}));
const mockedSearch = searchMediaOnElasticsearch as jest.MockedFunction<
  typeof searchMediaOnElasticsearch
>;

describe('mediaSearchHandler', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = { query: {} };
    res = { json: jest.fn() };
    next = jest.fn();
    mockedSearch.mockReset();
  });

  it('returns JSON with total, page, size, and results on success with defaults', async () => {
    const mockItems: MediaItem[] = [
      {
        id: '1',
        title: 'T',
        description: 'D',
        date: '2025-07-01',
        thumbnailUrl: 'u',
      },
    ];
    mockedSearch.mockResolvedValue({ total: 5, items: mockItems });

    await mediaSearchHandler(req as Request, res as Response, next);

    expect(mockedSearch).toHaveBeenCalledWith('', 1, 20);
    expect(res.json).toHaveBeenCalledWith({
      total: 5,
      page: 1,
      size: 20,
      results: mockItems,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('passes through custom query, page, and size', async () => {
    req.query = { query: 'foo', page: 2, size: 5 } as any;
    mockedSearch.mockResolvedValue({ total: 0, items: [] });

    await mediaSearchHandler(req as Request, res as Response, next);

    expect(mockedSearch).toHaveBeenCalledWith('foo', 2, 5);
    expect(res.json).toHaveBeenCalledWith({
      total: 0,
      page: 2,
      size: 5,
      results: [],
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next with error if service throws', async () => {
    const mockError = new Error('service failure');
    mockedSearch.mockRejectedValue(mockError);

    await mediaSearchHandler(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(mockError);
    expect(res.json).not.toHaveBeenCalled();
  });
});
