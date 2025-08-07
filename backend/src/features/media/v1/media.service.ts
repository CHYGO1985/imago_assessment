import { fetchMediaFromES } from './media.elasticsearch';
import mapHitsToMediaItems from './media.mapper';
import { MediaItem } from './media.interface';
import config from '@config/config';

const searchMediaOnElasticsearch = async (
  keyword: string,
  page = 1,
  size = 20,
): Promise<{ total: number; items: MediaItem[] }> => {
  const { total, hits } = await fetchMediaFromES(keyword, page, size);
  const items = mapHitsToMediaItems(hits);
  return { total, items };
};

export default searchMediaOnElasticsearch;
