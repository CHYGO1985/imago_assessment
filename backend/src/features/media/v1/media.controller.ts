import { Request, Response, NextFunction } from 'express';
import searchMediaOnElasticsearch from './media.service';

const mediaSearchHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { query = '', page = 1, size = 20 } = req.query as any;
    const { total, items } = await searchMediaOnElasticsearch(
      query,
      page,
      size,
    );
    res.json({ total, page, size, results: items });
  } catch (err) {
    next(err);
  }
};

export default mediaSearchHandler;
