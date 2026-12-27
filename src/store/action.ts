import { createAction } from '@reduxjs/toolkit';
import type { AuthorizationStatus } from '../consts';
import type { City, Offer, User } from '../types';

export const changeCity = createAction<City>('offers/changeCity');
export const loadOffers = createAction<Offer[]>('offers/loadOffers');
export const requireAuthorization = createAction<AuthorizationStatus>('user/requireAuthorization');
export const setUser = createAction<User>('user/setUser');
