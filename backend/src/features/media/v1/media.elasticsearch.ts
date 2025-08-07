import esClient from '@config/elasticsearch';
import config from '@config/config';
import type { SearchHit } from '@elastic/elasticsearch/lib/api/types';
import type { MediaSource } from './media.interface';

export interface RawSearchResult {
  total: number;
  hits: SearchHit<MediaSource>[];
}

export async function fetchMediaFromES(
  keyword: string,
  page = 1,
  size = 20,
): Promise<RawSearchResult> {
  const maxWindow = config.es.maxResultWindow;
  const maxPage = Math.ceil(maxWindow / size);

  if (page < 1) page = 1;
  if (page > maxPage) {
    page = maxPage;
  }

  const from = (page - 1) * size;

  if (from + size > maxWindow) {
    size = maxWindow - from;
  }

  const res = await esClient.search<MediaSource>({
    index: config.es.index,
    from,
    size,
    query: keyword
      ? {
          multi_match: {
            query: keyword,
            fields: ['suchtext'],
            fuzziness: 'AUTO',
            // for exact matches of keyword like "world cup", use operator: 'and'
          },
        }
      : { match_all: {} },
  });

  // normalize hits.total to a number
  const totalRaw = res.hits.total;
  const total = typeof totalRaw === 'number' ? totalRaw : totalRaw.value;

  const hits = res.hits.hits as SearchHit<MediaSource>[];

  return { total, hits };
}
