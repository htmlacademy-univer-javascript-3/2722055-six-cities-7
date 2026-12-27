import { AuthorizationStatus } from '../../consts';
import { FAVORITE_OFFER, OFFER } from '../../test-utils/fixtures';
import { requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction } from '../api-actions';
import { favoritesReducer } from './reducer';

describe('Редьюсер избранного', () => {
  const initialState = { offers: [], status: 'idle' as const, requestId: null, pendingIds: [], revision: 0 };
  const loadedState = { ...initialState, offers: [FAVORITE_OFFER], status: 'loaded' as const, revision: 2 };
  const request = { ...loadedState, status: 'loading' as const, requestId: 'current' };

  it('Возвращает начальное состояние, если состояние не передано', () => {
    expect(favoritesReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('Сохраняет текущее состояние при неизвестном действии', () => {
    expect(favoritesReducer(loadedState, { type: 'unknown' })).toBe(loadedState);
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])('Очищает все данные сессии при статусе %s', (status) => {
    expect(favoritesReducer({ ...loadedState, pendingIds: [OFFER.id] }, requireAuthorization(status))).toEqual(initialState);
    expect(loadedState.offers).toEqual([FAVORITE_OFFER]);
  });

  it('Сохраняет избранное для авторизованного пользователя', () => {
    expect(favoritesReducer(loadedState, requireAuthorization(AuthorizationStatus.Auth))).toBe(loadedState);
  });

  it('Начинает загрузку и сохраняет ранее загруженный список', () => {
    expect(favoritesReducer(loadedState, fetchFavoritesAction.pending('current', undefined))).toEqual(request);
  });

  it('Заменяет список при успешном завершении текущего запроса', () => {
    expect(favoritesReducer(request, fetchFavoritesAction.fulfilled([], 'current', undefined)))
      .toEqual({ ...request, offers: [], status: 'loaded' });
  });

  it('Игнорирует ответ на предыдущий запрос', () => {
    expect(favoritesReducer(request, fetchFavoritesAction.fulfilled([], 'old', undefined))).toBe(request);
  });

  it('Фиксирует ошибку загрузки и сохраняет ранее загруженный список', () => {
    const action = fetchFavoritesAction.rejected(new Error('Failed'), 'current', undefined);
    expect(favoritesReducer(request, action)).toEqual({ ...request, status: 'error' });
  });

  it('Игнорирует ошибку предыдущего запроса', () => {
    const action = fetchFavoritesAction.rejected(new Error('Failed'), 'old', undefined);
    expect(favoritesReducer(request, action)).toBe(request);
  });

  it('Устанавливает признак ожидания изменения избранного', () => {
    const action = changeFavoriteAction.pending('change', { offerId: OFFER.id, isFavorite: true });
    expect(favoritesReducer(initialState, action).pendingIds).toEqual([OFFER.id]);
  });

  it('Добавляет предложение в избранное, снимает признак ожидания и увеличивает версию списка', () => {
    const state = { ...initialState, pendingIds: [OFFER.id, 'other'] };
    const action = changeFavoriteAction.fulfilled(FAVORITE_OFFER, 'change', { offerId: OFFER.id, isFavorite: true });
    expect(favoritesReducer(state, action)).toEqual({ ...state, offers: [FAVORITE_OFFER], pendingIds: ['other'], revision: 1 });
    expect(state.offers).toEqual([]);
  });

  it('Обновляет существующее избранное предложение без добавления дубликата', () => {
    const updatedOffer = { ...FAVORITE_OFFER, price: 200 };
    const action = changeFavoriteAction.fulfilled(updatedOffer, 'change', { offerId: OFFER.id, isFavorite: true });
    expect(favoritesReducer(loadedState, action).offers).toEqual([updatedOffer]);
  });

  it('Удаляет из избранного только указанное предложение', () => {
    const otherFavorite = { ...FAVORITE_OFFER, id: 'other' };
    const state = { ...loadedState, offers: [FAVORITE_OFFER, otherFavorite], pendingIds: [OFFER.id] };
    const action = changeFavoriteAction.fulfilled(OFFER, 'change', { offerId: OFFER.id, isFavorite: false });
    const result = favoritesReducer(state, action);
    expect(result.offers).toEqual([otherFavorite]);
    expect(result.pendingIds).toEqual([]);
    expect(result.revision).toBe(state.revision + 1);
  });

  it('Снимает признак ожидания после ошибки и сохраняет избранное и версию списка', () => {
    const state = { ...loadedState, pendingIds: [OFFER.id, 'other'] };
    const action = changeFavoriteAction.rejected(new Error('Failed'), 'change', { offerId: OFFER.id, isFavorite: false });
    expect(favoritesReducer(state, action)).toEqual({ ...state, pendingIds: ['other'] });
  });
});
