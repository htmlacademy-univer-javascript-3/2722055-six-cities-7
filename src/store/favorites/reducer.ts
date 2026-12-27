import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus, RequestStatus } from '../../consts';
import type { FavoriteOffer, FavoriteRequestStatus } from '../../types';
import { requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction } from '../api-actions';

export type FavoritesState = {
  offers: FavoriteOffer[];
  status: FavoriteRequestStatus;
  requestId: string | null;
  pendingIds: string[];
  revision: number;
};

const INITIAL_STATE: FavoritesState = {
  offers: [],
  status: RequestStatus.Idle,
  requestId: null,
  pendingIds: [],
  revision: 0,
};

export const favoritesReducer = createReducer(INITIAL_STATE, (builder) => {
  builder
    .addCase(requireAuthorization, (_state, action) => {
      if (action.payload !== AuthorizationStatus.Auth) {
        return INITIAL_STATE;
      }
    })
    .addCase(fetchFavoritesAction.pending, (state, action) => {
      state.status = RequestStatus.Loading;
      state.requestId = action.meta.requestId;
    })
    .addCase(fetchFavoritesAction.fulfilled, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.offers = action.payload;
        state.status = RequestStatus.Loaded;
      }
    })
    .addCase(fetchFavoritesAction.rejected, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.status = RequestStatus.Error;
      }
    })
    .addCase(changeFavoriteAction.pending, (state, action) => {
      state.pendingIds.push(action.meta.arg.offerId);
    })
    .addCase(changeFavoriteAction.fulfilled, (state, action) => {
      state.revision++;
      state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg.offerId);
      const offer = action.payload;
      if (offer.isFavorite) {
        const index = state.offers.findIndex((item) => item.id === offer.id);
        const favorite = { ...offer, isFavorite: true as const };
        if (index === -1) {
          state.offers.push(favorite);
        } else {
          state.offers[index] = favorite;
        }
      } else {
        state.offers = state.offers.filter((item) => item.id !== offer.id);
      }
    })
    .addCase(changeFavoriteAction.rejected, (state, action) => {
      state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg.offerId);
    });
});
