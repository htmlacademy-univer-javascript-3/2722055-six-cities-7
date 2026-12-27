import type { RequestError, RequestStatus } from './consts';

export type OfferType = 'apartment' | 'room' | 'house' | 'hotel';
export type ReviewRating = 1 | 2 | 3 | 4 | 5;
export type FavoriteRequestStatus = Exclude<RequestStatus, typeof RequestStatus.NotFound>;
export type FavoriteRequestError = typeof RequestError.Unauthorized | typeof RequestError.Failure;
export type OfferRequestError = typeof RequestError.NotFound | typeof RequestError.Failure;
export type OfferHoverHandler = (offerId: string | null) => void;

export type CityName =
  | 'Amsterdam'
  | 'Paris'
  | 'Cologne'
  | 'Brussels'
  | 'Hamburg'
  | 'Dusseldorf';

export interface User {
  name: string;
  email: string;
  avatarUrl: string;
  isPro: boolean;
}

export type AuthData = {
  email: string;
  password: string;
};

export type AuthInfo = User & { token: string };

export interface Offer {
  id: string;
  title: string;
  type: OfferType;
  price: number;
  previewImage: string;
  city: {
    name: CityName;
    location: Location;
  };
  location: Location;
  isFavorite: boolean;
  isPremium: boolean;
  rating: number;
}

export type OfferDetails = Omit<Offer, 'previewImage'> & {
  description: string;
  bedrooms: number;
  goods: string[];
  host: Omit<User, 'email'>;
  images: string[];
  maxAdults: number;
};

export type OfferPageData = {
  offer: OfferDetails;
  nearbyOffers: Offer[];
  reviews: Review[];
};

export type Location = {
  latitude: number;
  longitude: number;
  zoom: number;
};

export interface Review {
  id: string;
  user: Omit<User, 'email'>;
  rating: number;
  date: string;
  comment: string;
}

export type ReviewData = {
  offerId: string;
  comment: string;
  rating: ReviewRating;
};

export type FavoriteOffer = Omit<Offer, 'isFavorite'> & { isFavorite: true };

export type FavoriteData = {
  offerId: string;
  isFavorite: boolean;
};

export type RatingValueType = 0 | ReviewRating;
export type RatingType = {
  value: ReviewRating;
  title: string;
};

export type City = {
  title: CityName;
  latitude: number;
  longitude: number;
  zoom: number;
};

export type Point = {
  title: string;
  latitude: number;
  longitude: number;
};
