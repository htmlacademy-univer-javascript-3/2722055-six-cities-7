import type { PointTuple } from 'leaflet';

export const MarkerConfig = {
  DefaultIconUrl: 'https://assets.htmlacademy.ru/content/intensive/javascript-1/demo/interactive-map/pin.svg',
  ActiveIconUrl: 'https://assets.htmlacademy.ru/content/intensive/javascript-1/demo/interactive-map/main-pin.svg',
  IconSize: [27, 39] as PointTuple,
  IconAnchor: [13.5, 39] as PointTuple,
} as const;

export const TileLayerConfig = {
  UrlTemplate: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
  Attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
} as const;
