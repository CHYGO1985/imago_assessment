import config from '../../config/config';

export const padMediaId = (id: string): string => id.padStart(10, '0');

export const mapDbValue = (rawDbName: string): string => {
  let dbCode: string = 'sp';

  switch (rawDbName) {
    case 'stock':
      dbCode = 'st';
      break;

    default:
      break;
  }

  return dbCode;
};

export const buildThumbnailUrl = (db: string, id: string): string => {
  const dbCode = mapDbValue(db || '');
  const paddedId = padMediaId(id);
  return `${config.es.thumbnailBaseUrl}/bild/${dbCode}/${paddedId}/${config.es.thumbnailSize}.jpg`;
};

export function splitTitleDescription(
  fullText: string | undefined,
  sep = ' - ',
): { title: string; description: string } {
  const text = fullText ?? '';
  const idx = text.indexOf(sep);

  if (text.length > 0 && idx >= 0) {
    return {
      title: text.substring(0, idx),
      description: text.substring(idx + sep.length),
    };
  }
  return {
    title: text || '—',
    description: '',
  };
}
