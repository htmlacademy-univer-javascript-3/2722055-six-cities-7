import { waitFor } from '@testing-library/react';
import { AuthorizationStatus } from '../consts';
import { getToken, saveToken } from '../services/token';
import { favoriteOffer, offer, offerPageData, review, user } from '../test-utils/fixtures';
import { createApiStore, pendingResponse } from '../test-utils/integration';
import { makeState } from '../test-utils/state';
import { changeFavoriteAction, checkAuthAction, fetchFavoritesAction, loginAction, logoutAction, postReviewAction } from './api-actions';

describe('Асинхронные операции с авторизацией', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    localStorage.clear();
    saveToken('session-token');
    const state = makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user } });
    state.favorites = { ...state.favorites, status: 'loaded' };
    state.offers = { ...state.offers, offers: [offer] };
    state.offer = { id: offer.id, requestId: null, status: 'loaded', data: offerPageData };
    environment = createApiStore(state);
  });
  afterEach(() => {
    environment.adapter.restore();
    localStorage.clear();
  });

  describe('Проверка авторизации', () => {
    it('Получает пользователя, сохраняет токен и загружает избранное', async () => {
      environment.adapter.onGet('/login').reply(200, { ...user, token: 'checked-token' });
      environment.adapter.onGet('/favorite').reply(200, [favoriteOffer]);
      const result = await environment.store.dispatch(checkAuthAction());
      expect(checkAuthAction.fulfilled.match(result)).toBe(true);
      expect(environment.store.getState().user).toEqual({ user, authorizationStatus: AuthorizationStatus.Auth });
      expect(getToken()).toBe('checked-token');
      await waitFor(() => expect(environment.store.getState().favorites.offers).toEqual([favoriteOffer]));
      expect(environment.adapter.history.get.map((request) => request.url)).toEqual(['/login', '/favorite']);
    });

    it('Сбрасывает авторизацию и удаляет токен при ответе 401', async () => {
      environment.adapter.onGet('/login').reply(401);
      const result = await environment.store.dispatch(checkAuthAction());
      expect(checkAuthAction.rejected.match(result)).toBe(true);
      expect(environment.store.getState().user).toEqual({ user: null, authorizationStatus: AuthorizationStatus.NoAuth });
      expect(getToken()).toBe('');
      expect(environment.adapter.history.get).toHaveLength(1);
    });

    it('Завершает проверку гостевым статусом при недоступности сервера', async () => {
      environment.adapter.onGet('/login').networkError();
      const result = await environment.store.dispatch(checkAuthAction());
      expect(checkAuthAction.rejected.match(result)).toBe(true);
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    });
  });

  describe('Вход в приложение', () => {
    const credentials = { email: user.email, password: 'password123' };

    it('Передаёт email и пароль, сохраняет токен и загружает избранное', async () => {
      environment.adapter.onPost('/login').reply(200, { ...user, token: 'login-token' });
      environment.adapter.onGet('/favorite').reply(200, [favoriteOffer]);
      const result = await environment.store.dispatch(loginAction(credentials));
      expect(loginAction.fulfilled.match(result)).toBe(true);
      expect(JSON.parse(environment.adapter.history.post[0].data as string)).toEqual(credentials);
      expect(environment.store.getState().user).toEqual({ user, authorizationStatus: AuthorizationStatus.Auth });
      expect(getToken()).toBe('login-token');
      await waitFor(() => expect(environment.store.getState().favorites.offers).toEqual([favoriteOffer]));
    });

    it('Возвращает подробности ошибок валидации сервера', async () => {
      environment.adapter.onPost('/login').reply(400, { message: 'Bad request', details: [{ messages: ['Некорректный email'] }, { messages: ['Некорректный пароль'] }] });
      const result = await environment.store.dispatch(loginAction(credentials));
      expect(loginAction.rejected.match(result)).toBe(true);
      expect(result.payload).toBe('Некорректный email Некорректный пароль');
      expect(getToken()).toBe('session-token');
      expect(environment.adapter.history.get).toHaveLength(0);
    });

    it('Возвращает понятное сообщение при сетевой ошибке', async () => {
      environment.adapter.onPost('/login').networkError();
      const result = await environment.store.dispatch(loginAction(credentials));
      expect(loginAction.rejected.match(result)).toBe(true);
      expect(result.payload).toBe('Could not sign in. Please try again.');
    });
  });

  describe('Выход из приложения', () => {
    it.each([204, 401])('Завершает сеанс и удаляет токен при ответе %s', async (status) => {
      environment.adapter.onDelete('/logout').reply(status);
      const result = await environment.store.dispatch(logoutAction());
      expect(logoutAction.fulfilled.match(result)).toBe(true);
      expect(environment.adapter.history.delete.map((request) => request.url)).toEqual(['/logout']);
      expect(getToken()).toBe('');
      expect(environment.store.getState().user).toEqual({ user: null, authorizationStatus: AuthorizationStatus.NoAuth });
    });

    it('Сохраняет сеанс при ошибке сервера', async () => {
      environment.adapter.onDelete('/logout').reply(500);
      const result = await environment.store.dispatch(logoutAction());
      expect(logoutAction.rejected.match(result)).toBe(true);
      expect(getToken()).toBe('session-token');
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Auth);
    });
  });

  describe('Загрузка избранного', () => {
    it('Получает список и обновляет отметки в общем списке и на странице предложения', async () => {
      environment.adapter.onGet('/favorite').reply(200, [favoriteOffer]);
      const result = await environment.store.dispatch(fetchFavoritesAction());
      expect(fetchFavoritesAction.fulfilled.match(result)).toBe(true);
      expect(result.payload).toEqual([favoriteOffer]);
      expect(environment.store.getState().favorites.offers).toEqual([favoriteOffer]);
      expect(environment.store.getState().offers.offers[0].isFavorite).toBe(true);
      expect(environment.store.getState().offer.data?.offer.isFavorite).toBe(true);
    });

    it('Сбрасывает сеанс при ответе 401', async () => {
      environment.adapter.onGet('/favorite').reply(401);
      const result = await environment.store.dispatch(fetchFavoritesAction());
      expect(result.payload).toBe('unauthorized');
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
      expect(getToken()).toBe('');
      expect(environment.store.getState().favorites.offers).toEqual([]);
    });

    it('Возвращает ошибку, сохраняя авторизацию при сбое сервера', async () => {
      environment.adapter.onGet('/favorite').reply(500);
      const result = await environment.store.dispatch(fetchFavoritesAction());
      expect(result.payload).toBe('error');
      expect(environment.store.getState().favorites.status).toBe('error');
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Auth);
    });

    it('Не отправляет повторный запрос во время загрузки', async () => {
      const pending = pendingResponse();
      environment.adapter.onGet('/favorite').reply(() => pending.response);
      const request = environment.store.dispatch(fetchFavoritesAction());
      const duplicate = await environment.store.dispatch(fetchFavoritesAction());
      expect(duplicate).toMatchObject({ meta: { condition: true } });
      expect(environment.adapter.history.get).toHaveLength(1);
      pending.resolve([200, [favoriteOffer]]);
      await request;
    });

    it('Не применяет ответ от предыдущего сеанса', async () => {
      const pending = pendingResponse();
      environment.adapter.onGet('/favorite').reply(() => pending.response);
      const request = environment.store.dispatch(fetchFavoritesAction());
      saveToken('another-session');
      pending.resolve([200, [favoriteOffer]]);
      const result = await request;
      expect(fetchFavoritesAction.rejected.match(result)).toBe(true);
      expect(environment.store.getState().favorites.offers).toEqual([]);
      expect(getToken()).toBe('another-session');
    });
  });

  describe('Изменение избранного', () => {
    it.each([true, false])('Передаёт серверу состояние избранного %s и обновляет предложение', async (isFavorite) => {
      const updatedOffer = { ...offer, isFavorite };
      const path = `/favorite/${offer.id}/${Number(isFavorite)}`;
      environment.adapter.onPost(path).reply(200, updatedOffer);
      const result = await environment.store.dispatch(changeFavoriteAction({ offerId: offer.id, isFavorite }));
      expect(changeFavoriteAction.fulfilled.match(result)).toBe(true);
      expect(environment.adapter.history.post.map((request) => request.url)).toEqual([path]);
      expect(environment.store.getState().offers.offers[0].isFavorite).toBe(isFavorite);
      expect(environment.store.getState().offer.data?.offer.isFavorite).toBe(isFavorite);
      expect(environment.store.getState().favorites.offers).toEqual(isFavorite ? [favoriteOffer] : []);
      expect(environment.store.getState().favorites.pendingIds).toEqual([]);
    });

    it('Удаляет токен и сбрасывает авторизацию при ответе 401', async () => {
      environment.adapter.onPost(`/favorite/${offer.id}/1`).reply(401);
      const result = await environment.store.dispatch(changeFavoriteAction({ offerId: offer.id, isFavorite: true }));
      expect(result.payload).toBe('unauthorized');
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
      expect(getToken()).toBe('');
    });

    it('Сохраняет исходное предложение и снимает блокировку при ошибке', async () => {
      environment.adapter.onPost(`/favorite/${offer.id}/1`).networkError();
      const result = await environment.store.dispatch(changeFavoriteAction({ offerId: offer.id, isFavorite: true }));
      expect(result.payload).toBe('error');
      expect(environment.store.getState().offers.offers[0]).toEqual(offer);
      expect(environment.store.getState().favorites.pendingIds).toEqual([]);
    });

    it('Не отправляет повторный запрос для того же предложения', async () => {
      const pending = pendingResponse();
      environment.adapter.onPost(`/favorite/${offer.id}/1`).reply(() => pending.response);
      const request = environment.store.dispatch(changeFavoriteAction({ offerId: offer.id, isFavorite: true }));
      const duplicate = await environment.store.dispatch(changeFavoriteAction({ offerId: offer.id, isFavorite: true }));
      expect(duplicate).toMatchObject({ meta: { condition: true } });
      expect(environment.adapter.history.post).toHaveLength(1);
      pending.resolve([200, favoriteOffer]);
      await request;
    });
  });

  describe('Отправка отзыва', () => {
    const data = { offerId: offer.id, comment: review.comment, rating: 5 as const };

    it('Передаёт текст и рейтинг и добавляет ответ сервера к отзывам предложения', async () => {
      const newReview = { ...review, id: 'new-review' };
      environment.adapter.onPost(`/comments/${offer.id}`).reply(200, newReview);
      const result = await environment.store.dispatch(postReviewAction(data));
      expect(postReviewAction.fulfilled.match(result)).toBe(true);
      expect(JSON.parse(environment.adapter.history.post[0].data as string)).toEqual({ comment: data.comment, rating: data.rating });
      expect(environment.store.getState().offer.data?.reviews).toEqual([newReview, review]);
    });

    it('Возвращает подробности ошибки и сохраняет старые отзывы', async () => {
      environment.adapter.onPost(`/comments/${offer.id}`).reply(400, { details: [{ messages: ['Недопустимый текст'] }] });
      const result = await environment.store.dispatch(postReviewAction(data));
      expect(postReviewAction.rejected.match(result)).toBe(true);
      expect(result.payload).toBe('Недопустимый текст');
      expect(environment.store.getState().offer.data?.reviews).toEqual([review]);
    });

    it('Сбрасывает сеанс при ответе 401', async () => {
      environment.adapter.onPost(`/comments/${offer.id}`).reply(401);
      const result = await environment.store.dispatch(postReviewAction(data));
      expect(postReviewAction.rejected.match(result)).toBe(true);
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
      expect(getToken()).toBe('');
    });

    it('Возвращает сообщение при сетевой ошибке', async () => {
      environment.adapter.onPost(`/comments/${offer.id}`).networkError();
      const result = await environment.store.dispatch(postReviewAction(data));
      expect(result.payload).toBe('Could not submit review. Please try again.');
    });
  });
});
