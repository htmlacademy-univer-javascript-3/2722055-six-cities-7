import { AuthorizationStatus, CITIES } from '../consts';
import { OFFER, USER } from '../test-utils/fixtures';
import { changeCity, loadOffers, requireAuthorization, setUser } from './action';
import { changeFavoriteAction, checkAuthAction, fetchFavoritesAction, fetchOfferAction, fetchOffersAction, loginAction, logoutAction, postReviewAction } from './api-actions';

describe('Создатели действий', () => {
  it.each([
    { action: changeCity(CITIES[0]), type: 'offers/changeCity', payload: CITIES[0] },
    { action: loadOffers([OFFER]), type: 'offers/loadOffers', payload: [OFFER] },
    { action: requireAuthorization(AuthorizationStatus.Auth), type: 'user/requireAuthorization', payload: AuthorizationStatus.Auth },
    { action: setUser(USER), type: 'user/setUser', payload: USER },
  ])('Создаёт действие $type с переданными данными', ({ action, type, payload }) => {
    expect(action.type).toBe(type);
    expect(action.payload).toEqual(payload);
  });

  it.each([fetchOffersAction, fetchOfferAction, fetchFavoritesAction, changeFavoriteAction, checkAuthAction, loginAction, logoutAction, postReviewAction])('Использует домен и действие в имени асинхронной операции', (actionCreator) => {
    expect(actionCreator.typePrefix).toMatch(/^[a-z][a-zA-Z]*\/[a-z][a-zA-Z]*$/);
    expect(actionCreator.pending.type).toBe(`${actionCreator.typePrefix}/pending`);
    expect(actionCreator.fulfilled.type).toBe(`${actionCreator.typePrefix}/fulfilled`);
    expect(actionCreator.rejected.type).toBe(`${actionCreator.typePrefix}/rejected`);
  });
});
