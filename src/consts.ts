import type { City } from './types';

export enum AuthorizationStatus {
  Auth = 'AUTH',
  NoAuth = 'NO_AUTH',
  Unknown = 'UNKNOWN',
}

export const CITIES: City[] = [
  { title: 'Paris', latitude: 48.85661, longitude: 2.351499, zoom: 12 },
  { title: 'Cologne', latitude: 50.938361, longitude: 6.959974, zoom: 12 },
  { title: 'Brussels', latitude: 50.846557, longitude: 4.351697, zoom: 12 },
  {
    title: 'Amsterdam',
    latitude: 52.35514938496378,
    longitude: 4.673877537499948,
    zoom: 10,
  },
  { title: 'Hamburg', latitude: 53.550341, longitude: 10.000654, zoom: 12 },
  { title: 'Dusseldorf', latitude: 51.225402, longitude: 6.776314, zoom: 12 },
];
