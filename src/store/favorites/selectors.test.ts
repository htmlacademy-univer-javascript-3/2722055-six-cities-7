import { RequestStatus } from '../../consts';
import { FAVORITE_OFFER, OFFER } from '../../test-utils/fixtures';
import { makeState } from '../../test-utils/state';
import { selectFavoriteCities, selectFavoriteCount, selectFavoriteGroups, selectIsFavoritePending, selectIsOfferBookmarked } from './selectors';

describe('Селекторы избранного', () => {
  it('Вычисляет количество, города и группы по исходному списку', () => {
    const state = makeState();
    const secondOffer = { ...FAVORITE_OFFER, id: 'cologne-offer', city: { ...FAVORITE_OFFER.city, name: 'Cologne' as const } };
    state.favorites = { ...state.favorites, status: RequestStatus.Loaded, offers: [FAVORITE_OFFER, secondOffer] };
    expect(selectFavoriteCount(state)).toBe(2);
    expect(selectFavoriteCities(state)).toEqual(['Cologne', 'Paris']);
    expect(selectFavoriteGroups(state)).toEqual({ Paris: [FAVORITE_OFFER], Cologne: [secondOffer] });
  });

  it('Сохраняет результат группировки при изменении другого раздела состояния', () => {
    const state = makeState();
    state.favorites = { ...state.favorites, offers: [FAVORITE_OFFER] };
    const groups = selectFavoriteGroups(state);
    const updatedState = { ...state, offers: { ...state.offers, offers: [OFFER] } };
    expect(selectFavoriteGroups(updatedState)).toBe(groups);
  });

  it('Определяет блокировку кнопки по идентификатору ожидающего предложения', () => {
    const state = makeState();
    state.favorites = { ...state.favorites, pendingIds: [OFFER.id] };
    expect(selectIsFavoritePending(state, OFFER.id)).toBe(true);
    expect(selectIsFavoritePending(state, 'other-offer')).toBe(false);
  });

  it('Использует загруженный список вместо устаревшей отметки карточки', () => {
    const state = makeState();
    state.favorites = { ...state.favorites, status: RequestStatus.Loaded, offers: [FAVORITE_OFFER] };
    expect(selectIsOfferBookmarked(state, OFFER.id, false)).toBe(true);
    expect(selectIsOfferBookmarked(state, 'other-offer', true)).toBe(false);
  });

  it.each([RequestStatus.Idle, RequestStatus.Loading, RequestStatus.Error])('Сохраняет отметку из предложения до загрузки избранного: %s', (status) => {
    const state = makeState();
    state.favorites = { ...state.favorites, status };
    expect(selectIsOfferBookmarked(state, OFFER.id, true)).toBe(true);
    expect(selectIsOfferBookmarked(state, OFFER.id, false)).toBe(false);
  });
});
