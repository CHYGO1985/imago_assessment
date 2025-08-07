import httpContext from 'express-http-context';
import logger from 'common/utils/logger';
import uniqueReqId from '../uniqueReqId.middleware';

jest.mock('express-http-context', () => ({
  __esModule: true,
  default: {
    set: jest.fn(),
    get: jest.fn(),
  },
}));

jest.mock('common/utils/logger', () => ({
  __esModule: true,
  default: {
    info: jest.fn(),
  },
}));

jest.mock('uuid', () => ({
  __esModule: true,
  v4: jest.fn(() => 'test-uuid'),
}));

describe('uniqueReqId middleware', () => {
  let req: Partial<{}>;
  let res: { on: jest.Mock; finishCallback?: () => void };
  let next: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {};
    res = {
      on: jest.fn((event: string, callback: () => void) => {
        if (event === 'finish') {
          res.finishCallback = callback;
        }
      }),
    } as any;
    next = jest.fn();

    // Ensure httpContext.get returns the same UUID
    (httpContext.get as jest.Mock).mockReturnValue('test-uuid');
  });

  it('sets a unique request id, logs START, registers finish handler, and calls next()', () => {
    uniqueReqId(req as any, res as any, next);

    expect(httpContext.set).toHaveBeenCalledWith('ReqId', 'test-uuid');
    expect(logger.info).toHaveBeenCalledWith('START Request Id: test-uuid');
    expect(res.on).toHaveBeenCalledWith('finish', expect.any(Function));
    expect(next).toHaveBeenCalled();

    expect(res.finishCallback).toBeDefined();
    res.finishCallback!();
    expect(logger.info).toHaveBeenCalledWith('END Request Id: test-uuid');
  });
});
