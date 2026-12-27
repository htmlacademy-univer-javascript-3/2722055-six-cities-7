import { AuthorizationStatus } from '../../consts';
import { FAVORITE_OFFER, NEARBY_OFFER, OFFER, OFFER_PAGE_DATA, REVIEW } from '../../test-utils/fixtures';
import { requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction, fetchOfferAction, postReviewAction } from '../api-actions';
import { offerReducer } from './reducer';

describe('Редьюсер страницы предложения', () => {
  const initialState = { id: null, requestId: null, status: 'idle' as const, data: null };
  const loadedState = { id: OFFER.id, requestId: 'current', status: 'loaded' as const, data: OFFER_PAGE_DATA };

  it('Возвращает начальное состояние, если состояние не передано', () => {
    expect(offerReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('Сохраняет текущее состояние при неизвестном действии', () => {
    expect(offerReducer(loadedState, { type: 'unknown' })).toBe(loadedState);
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])('Снимает отметки избранного у выбранного и соседних предложений при статусе %s', (status) => {
    const state = { ...loadedState, data: { ...OFFER_PAGE_DATA, offer: { ...OFFER_PAGE_DATA.offer, isFavorite: true } } };
    const result = offerReducer(state, requireAuthorization(status));
    expect(result.data?.offer.isFavorite).toBe(false);
    expect(result.data?.nearbyOffers[0].isFavorite).toBe(false);
    expect(state.data.offer.isFavorite).toBe(true);
    expect(state.data.nearbyOffers[0].isFavorite).toBe(true);
  });

  it('Сохраняет отметки избранного при успешной авторизации', () => {
    expect(offerReducer(loadedState, requireAuthorization(AuthorizationStatus.Auth))).toBe(loadedState);
  });

  it('Синхронизирует выбранное и соседние предложения со списком избранного', () => {
    const action = fetchFavoritesAction.fulfilled([FAVORITE_OFFER], 'favorites', undefined);
    const result = offerReducer(loadedState, action);
    expect(result.data?.offer.isFavorite).toBe(true);
    expect(result.data?.nearbyOffers[0].isFavorite).toBe(false);
  });

  it('Обновляет отметку избранного у выбранного предложения', () => {
    const action = changeFavoriteAction.fulfilled(FAVORITE_OFFER, 'change', { offerId: OFFER.id, isFavorite: true });
    const result = offerReducer(loadedState, action);
    expect(result.data?.offer.isFavorite).toBe(true);
    expect(result.data?.nearbyOffers).toBe(loadedState.data.nearbyOffers);
  });

  it('Обновляет соседнее предложение и сохраняет выбранное предложение', () => {
    const action = changeFavoriteAction.fulfilled({ ...NEARBY_OFFER, isFavorite: false }, 'change', { offerId: NEARBY_OFFER.id, isFavorite: false });
    const result = offerReducer(loadedState, action);
    expect(result.data?.nearbyOffers[0].isFavorite).toBe(false);
    expect(result.data?.offer).toBe(loadedState.data.offer);
  });

  it('Игнорирует изменение избранного для постороннего предложения', () => {
    const action = changeFavoriteAction.fulfilled({ ...FAVORITE_OFFER, id: 'other' }, 'change', { offerId: 'other', isFavorite: true });
    expect(offerReducer(loadedState, action)).toBe(loadedState);
  });

  it('Обрабатывает действия с сессией и избранным до загрузки предложения', () => {
    const actions = [
      requireAuthorization(AuthorizationStatus.NoAuth),
      fetchFavoritesAction.fulfilled([FAVORITE_OFFER], 'favorites', undefined),
      changeFavoriteAction.fulfilled(FAVORITE_OFFER, 'change', { offerId: OFFER.id, isFavorite: true }),
      postReviewAction.fulfilled(REVIEW, 'comment', { offerId: OFFER.id, comment: REVIEW.comment, rating: 5 }),
    ];
    actions.forEach((action) => expect(offerReducer(initialState, action)).toBe(initialState));
  });

  it('Очищает данные предыдущего предложения при начале нового запроса', () => {
    const result = offerReducer(loadedState, fetchOfferAction.pending('next-request', 'next-offer'));
    expect(result).toEqual({ id: 'next-offer', requestId: 'next-request', status: 'loading', data: null });
    expect(loadedState.data).toEqual(OFFER_PAGE_DATA);
  });

  it('Сохраняет подробности, соседние предложения и отзывы из текущего запроса', () => {
    const state = offerReducer(initialState, fetchOfferAction.pending('current', OFFER.id));
    expect(offerReducer(state, fetchOfferAction.fulfilled(OFFER_PAGE_DATA, 'current', OFFER.id))).toEqual(loadedState);
  });

  it('Игнорирует успешный ответ на устаревший запрос', () => {
    const action = fetchOfferAction.fulfilled(OFFER_PAGE_DATA, 'old', 'old-offer');
    expect(offerReducer(loadedState, action)).toBe(loadedState);
  });

  it.each(['not-found', 'error'] as const)('Фиксирует ошибку текущего запроса: %s', (reason) => {
    const state = offerReducer(initialState, fetchOfferAction.pending('current', OFFER.id));
    const action = fetchOfferAction.rejected(null, 'current', OFFER.id, reason);
    expect(offerReducer(state, action)).toEqual({ ...state, status: reason });
  });

  it('Фиксирует ошибку, если отклонённое действие не содержит данных', () => {
    const state = offerReducer(initialState, fetchOfferAction.pending('current', OFFER.id));
    const action = fetchOfferAction.rejected(new Error('Failed'), 'current', OFFER.id);
    expect(offerReducer(state, action).status).toBe('error');
  });

  it('Игнорирует ошибку устаревшего запроса', () => {
    const action = fetchOfferAction.rejected(null, 'old', 'old-offer', 'not-found');
    expect(offerReducer(loadedState, action)).toBe(loadedState);
  });

  it('Добавляет новый отзыв в начало и не изменяет предыдущий список', () => {
    const newReview = { ...REVIEW, id: 'new-review', comment: 'Another review' };
    const action = postReviewAction.fulfilled(newReview, 'comment', { offerId: OFFER.id, comment: newReview.comment, rating: 5 });
    const result = offerReducer(loadedState, action);
    expect(result.data?.reviews).toEqual([newReview, REVIEW]);
    expect(loadedState.data.reviews).toEqual([REVIEW]);
  });

  it('Игнорирует запоздавший отзыв для другого предложения', () => {
    const action = postReviewAction.fulfilled(REVIEW, 'comment', { offerId: 'other', comment: REVIEW.comment, rating: 5 });
    expect(offerReducer(loadedState, action)).toBe(loadedState);
  });
});
