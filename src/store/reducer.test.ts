import { AuthorizationStatus, CITIES } from '../consts';
import { FAVORITE_OFFER, OFFER, OFFER_PAGE_DATA, REVIEW, USER } from '../test-utils/fixtures';
import { changeCity, loadOffers, requireAuthorization, setUser } from './action';
import { changeFavoriteAction, fetchFavoritesAction, fetchOfferAction, postReviewAction } from './api-actions';
import { reducer } from './reducer';

describe('Корневой редьюсер', () => {
  it('Инициализирует все четыре предметные области', () => {
    const state = reducer(undefined, { type: 'unknown' });
    expect(Object.keys(state).sort()).toEqual(['favorites', 'offer', 'offers', 'user']);
    expect(state.offers.city.title).toBe('Paris');
    expect(state.user.authorizationStatus).toBe(AuthorizationStatus.Unknown);
    expect(state.offer.status).toBe('idle');
    expect(state.favorites.status).toBe('idle');
  });

  it('Сохраняет все предметные области при неизвестном действии', () => {
    const state = reducer(undefined, { type: 'unknown' });
    expect(reducer(state, { type: 'another-action' })).toBe(state);
  });

  it('Обновляет город и сохраняет остальные предметные области', () => {
    const state = reducer(undefined, { type: 'unknown' });
    const result = reducer(state, changeCity(CITIES[3]));
    expect(result.offers.city.title).toBe('Amsterdam');
    expect(result.user).toBe(state.user);
    expect(result.offer).toBe(state.offer);
    expect(result.favorites).toBe(state.favorites);
    expect(state.offers.city.title).toBe('Paris');
  });

  it('Синхронизирует изменение избранного во всех представлениях предложения', () => {
    let state = reducer(undefined, loadOffers([OFFER]));
    state = reducer(state, fetchOfferAction.pending('current', OFFER.id));
    state = reducer(state, fetchOfferAction.fulfilled(OFFER_PAGE_DATA, 'current', OFFER.id));
    const action = changeFavoriteAction.fulfilled(FAVORITE_OFFER, 'change', { offerId: OFFER.id, isFavorite: true });
    const result = reducer(state, action);
    expect(result.offers.offers[0].isFavorite).toBe(true);
    expect(result.offer.data?.offer.isFavorite).toBe(true);
    expect(result.favorites.offers).toEqual([FAVORITE_OFFER]);
    expect(result.user).toBe(state.user);
  });

  it('Очищает данные пользователя и избранного во всех областях при выходе', () => {
    let state = reducer(undefined, loadOffers([FAVORITE_OFFER]));
    state = reducer(state, setUser(USER));
    state = reducer(state, requireAuthorization(AuthorizationStatus.Auth));
    state = reducer(state, fetchOfferAction.pending('current', OFFER.id));
    state = reducer(state, fetchOfferAction.fulfilled(OFFER_PAGE_DATA, 'current', OFFER.id));
    state = reducer(state, fetchFavoritesAction.pending('favorites', undefined));
    state = reducer(state, fetchFavoritesAction.fulfilled([FAVORITE_OFFER], 'favorites', undefined));
    const result = reducer(state, requireAuthorization(AuthorizationStatus.NoAuth));
    expect(result.user).toEqual({ authorizationStatus: AuthorizationStatus.NoAuth, user: null });
    expect(result.favorites.offers).toEqual([]);
    expect(result.offers.offers[0].isFavorite).toBe(false);
    expect(result.offer.data?.offer.isFavorite).toBe(false);
    expect(state.favorites.offers).toEqual([FAVORITE_OFFER]);
  });

  it('Добавляет отзыв и сохраняет остальные предметные области', () => {
    let state = reducer(undefined, fetchOfferAction.pending('current', OFFER.id));
    state = reducer(state, fetchOfferAction.fulfilled(OFFER_PAGE_DATA, 'current', OFFER.id));
    const action = postReviewAction.fulfilled({ ...REVIEW, id: 'new-review' }, 'comment', { offerId: OFFER.id, comment: REVIEW.comment, rating: 5 });
    const result = reducer(state, action);
    expect(result.offer.data?.reviews).toHaveLength(2);
    expect(result.offers).toBe(state.offers);
    expect(result.user).toBe(state.user);
    expect(result.favorites).toBe(state.favorites);
  });
});
