import { combineReducers } from '@reduxjs/toolkit';
import { offerReducer } from './offer';
import { offersReducer } from './offers';
import { userReducer } from './user';
import { favoritesReducer } from './favorites';

export const reducer = combineReducers({
  offers: offersReducer,
  user: userReducer,
  offer: offerReducer,
  favorites: favoritesReducer,
});
