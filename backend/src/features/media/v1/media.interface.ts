export interface MediaItem {
  id: string;
  title: string;
  description: string;
  date: string;
  photographer?: string;
  width?: number;
  height?: number;
  thumbnailUrl: string;
}

export interface MediaSource {
  bildnummer?: string;
  datum?: string;
  suchtext?: string;
  fotografen?: string;
  hoehe?: string;
  breite?: string;
  db?: string;
}
