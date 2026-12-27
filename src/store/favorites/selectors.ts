import { createSelector } from '@reduxjs/toolkit';
import { RequestStatus } from '../../consts';
import { groupFavoritesByCity } from '../../entities/favorite/utils';
import type { CityName } from '../../types';
import type { RootState } from '..';

export const selectFavoriteOffers = (state: RootState) => state.favorites.offers;
export const selectFavoriteCount = (state: RootState) => state.favorites.offers.length;
export const selectFavoritesStatus = (state: RootState) => state.favorites.status;
export const selectFavoritePendingIds = (state: RootState) => state.favorites.pendingIds;
export const selectIsFavoritePending = (state: RootState, offerId: string) => selectFavoritePendingIds(state).includes(offerId);
export const selectIsOfferBookmarked = (state: RootState, offerId: string, isFavorite: boolean) =>
  selectFavoritesStatus(state) === RequestStatus.Loaded
    ? selectFavoriteOffers(state).some((offer) => offer.id === offerId)
    : isFavorite;
export const selectFavoriteGroups = createSelector([selectFavoriteOffers], groupFavoritesByCity);
export const selectFavoriteCities = createSelector([selectFavoriteGroups], (groups) =>
  (Object.keys(groups) as CityName[]).sort((firstCity, secondCity) => firstCity.localeCompare(secondCity)),
);
