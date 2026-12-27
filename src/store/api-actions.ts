import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { ApiRoute, AuthorizationStatus, ErrorMessage, RequestError, RequestStatus } from '../consts';
import { dropToken, getToken, saveToken } from '../services/token';
import type { AuthData, AuthInfo, FavoriteData, FavoriteOffer, FavoriteRequestError, Offer, OfferDetails, OfferPageData, OfferRequestError, Review, ReviewData } from '../types';
import { loadOffers, requireAuthorization, setUser } from './action';
import type { FavoritesState } from './favorites/reducer';

type ApiErrorDetail = {
  messages: string[];
};

type ApiError = {
  message: string;
  details?: ApiErrorDetail[];
};

type FavoritesRequestState = {
  favorites: FavoritesState;
};

type ApiThunkConfig = {
  extra: AxiosInstance;
};

type FavoritesThunkConfig = ApiThunkConfig & {
  state: FavoritesRequestState;
  rejectValue: FavoriteRequestError;
};

type AuthThunkConfig = ApiThunkConfig & {
  state: FavoritesRequestState;
  rejectValue: string;
};

type OfferThunkConfig = ApiThunkConfig & {
  rejectValue: OfferRequestError;
};

type ReviewThunkConfig = ApiThunkConfig & {
  rejectValue: string;
};

export const fetchOffersAction = createAsyncThunk<void, undefined, ApiThunkConfig>(
  'offers/fetchOffers',
  async (_argument, { dispatch, extra: api }) => {
    const { data: offers } = await api.get<Offer[]>(ApiRoute.Offers);
    dispatch(loadOffers(offers));
  },
);

export const fetchFavoritesAction = createAsyncThunk<FavoriteOffer[], undefined, FavoritesThunkConfig>(
  'favorites/fetchFavorites',
  async (_argument, { dispatch, extra: api, getState, rejectWithValue }) => {
    const requestToken = getToken();
    const revision = getState().favorites.revision;
    try {
      const { data: favoriteOffers } = await api.get<FavoriteOffer[]>(ApiRoute.Favorites);
      if (getToken() !== requestToken) {
        return rejectWithValue(RequestError.Failure);
      }
      return getState().favorites.revision === revision ? favoriteOffers : getState().favorites.offers;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED && getToken() === requestToken) {
        dropToken();
        dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
        return rejectWithValue(RequestError.Unauthorized);
      }
      return rejectWithValue(RequestError.Failure);
    }
  },
  { condition: (_argument, { getState }) => getState().favorites.status !== RequestStatus.Loading },
);

export const changeFavoriteAction = createAsyncThunk<Offer, FavoriteData, FavoritesThunkConfig>(
  'favorites/changeFavorite',
  async ({ offerId, isFavorite }, { dispatch, extra: api, rejectWithValue }) => {
    const requestToken = getToken();
    try {
      const { data } = await api.post<Offer>(`${ApiRoute.Favorites}/${offerId}/${Number(isFavorite)}`);
      return getToken() === requestToken ? data : rejectWithValue(RequestError.Failure);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED && getToken() === requestToken) {
        dropToken();
        dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
        return rejectWithValue(RequestError.Unauthorized);
      }
      return rejectWithValue(RequestError.Failure);
    }
  },
  {
    condition: ({ offerId }, { getState }) => {
      const { status, pendingIds } = getState().favorites;
      return status !== RequestStatus.Loading && !pendingIds.includes(offerId);
    },
  },
);

export const checkAuthAction = createAsyncThunk<void, undefined, AuthThunkConfig>(
  'user/checkAuth',
  async (_argument, { dispatch, extra: api }) => {
    try {
      const { data } = await api.get<AuthInfo>(ApiRoute.Login);
      const { token, ...user } = data;
      saveToken(token);
      dispatch(setUser(user));
      dispatch(requireAuthorization(AuthorizationStatus.Auth));
      dispatch(fetchFavoritesAction());
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED) {
        dropToken();
      }
      dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
      throw error;
    }
  },
);

export const loginAction = createAsyncThunk<void, AuthData, AuthThunkConfig>(
  'user/login',
  async (authData, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<AuthInfo>(ApiRoute.Login, authData);
      const { token, ...user } = data;
      saveToken(token);
      dispatch(setUser(user));
      dispatch(requireAuthorization(AuthorizationStatus.Auth));
      dispatch(fetchFavoritesAction());
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        const data = error.response?.data;
        const message = data?.details?.flatMap((detail) => detail.messages).join(' ') || data?.message;
        return rejectWithValue(message || ErrorMessage.SignIn);
      }
      return rejectWithValue(ErrorMessage.SignIn);
    }
  },
);

export const logoutAction = createAsyncThunk<void, undefined, ApiThunkConfig>(
  'user/logout',
  async (_argument, { dispatch, extra: api }) => {
    try {
      await api.delete(ApiRoute.Logout);
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== StatusCodes.UNAUTHORIZED) {
        throw error;
      }
    }
    dropToken();
    dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
  },
);

export const fetchOfferAction = createAsyncThunk<OfferPageData, string, OfferThunkConfig>(
  'offers/fetchOffer',
  async (offerId, { extra: api, rejectWithValue, signal }) => {
    try {
      const [offer, nearbyOffers, reviews] = await Promise.all([
        api.get<OfferDetails>(`${ApiRoute.Offers}/${offerId}`, { signal }),
        api.get<Offer[]>(`${ApiRoute.Offers}/${offerId}${ApiRoute.Nearby}`, { signal }),
        api.get<Review[]>(`${ApiRoute.Comments}/${offerId}`, { signal }),
      ]);
      return {
        offer: offer.data,
        nearbyOffers: nearbyOffers.data,
        reviews: reviews.data,
      };
    } catch (error) {
      return rejectWithValue(isAxiosError(error) && error.response?.status === StatusCodes.NOT_FOUND
        ? RequestError.NotFound
        : RequestError.Failure);
    }
  },
);

export const postReviewAction = createAsyncThunk<Review, ReviewData, ReviewThunkConfig>(
  'offers/postReview',
  async ({ offerId, comment, rating }, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<Review>(`${ApiRoute.Comments}/${offerId}`, { comment, rating });
      return data;
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        if (error.response?.status === StatusCodes.UNAUTHORIZED) {
          dropToken();
          dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
        }
        const data = error.response?.data;
        const message = data?.details?.flatMap((detail) => detail.messages).join(' ') || data?.message;
        return rejectWithValue(message || ErrorMessage.ReviewSubmission);
      }
      return rejectWithValue(ErrorMessage.ReviewSubmission);
    }
  },
);
