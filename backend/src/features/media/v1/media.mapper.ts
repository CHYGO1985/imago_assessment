import { splitTitleDescription, buildThumbnailUrl } from 'common/utils/media';
import type { SearchHit } from '@elastic/elasticsearch/lib/api/types';
import { MediaItem, MediaSource } from './media.interface';

const mapHitsToMediaItems = (hits: SearchHit<MediaSource>[]): MediaItem[] => {
  return hits
    .map((hit) => {
      // destructure to avoid lint errors
      const { _source: src, _id: hitId } = hit;
      if (!src) return null;

      const id = src.bildnummer ?? hitId;
      const { title, description } = splitTitleDescription(src.suchtext);

      return {
        id,
        title,
        description,
        date: src.datum,
        photographer: src.fotografen,
        width: src.breite ? Number(src.breite) : undefined,
        height: src.hoehe ? Number(src.hoehe) : undefined,
        thumbnailUrl: buildThumbnailUrl(src.db, id),
      };
    })
    .filter((item) => item !== null) as MediaItem[];
};

export default mapHitsToMediaItems;
