import type { City } from './types';

export enum AuthorizationStatus {
  Auth = 'AUTH',
  NoAuth = 'NO_AUTH',
  Unknown = 'UNKNOWN',
}

export const RequestStatus = {
  Idle: 'idle',
  Loading: 'loading',
  Loaded: 'loaded',
  Error: 'error',
  NotFound: 'not-found',
} as const;

export type RequestStatus = (typeof RequestStatus)[keyof typeof RequestStatus];

export const RequestError = {
  Unauthorized: 'unauthorized',
  Failure: RequestStatus.Error,
  NotFound: RequestStatus.NotFound,
} as const;

export const ApiRoute = {
  Offers: '/offers',
  Nearby: '/nearby',
  Favorites: '/favorite',
  Comments: '/comments',
  Login: '/login',
  Logout: '/logout',
} as const;

export const OfferLimit = {
  GalleryImageCount: 6,
  NearbyOfferCount: 3,
} as const;

export const ReviewLimit = {
  MinimumLength: 50,
  MaximumLength: 300,
  VisibleCount: 10,
} as const;

export const RatingConfig = {
  Empty: 0,
  PercentPerStar: 20,
} as const;

export const ErrorMessage = {
  SignIn: 'Could not sign in. Please try again.',
  SignOut: 'Could not sign out. Please try again.',
  Password: 'Password must contain at least one letter and one digit.',
  ReviewSubmission: 'Could not submit review. Please try again.',
  OffersLoading: 'Could not load offers. Please try again later.',
  OfferLoading: 'Could not load offer. Please try again later.',
  FavoritesLoading: 'Could not load favorites. Please try again later.',
  FavoriteUpdate: 'Could not update favorites. Please try again.',
} as const;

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
