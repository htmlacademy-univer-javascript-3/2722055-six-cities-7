import { waitFor } from '@testing-library/react';
import { AuthorizationStatus } from '../consts';
import { getToken, saveToken } from '../services/token';
import { FAVORITE_OFFER, OFFER, OFFER_PAGE_DATA, REVIEW, USER } from '../test-utils/fixtures';
import { createApiStore, createPendingResponse } from '../test-utils/integration';
import { makeState } from '../test-utils/state';
import { requireAuthorization } from './action';
import { changeFavoriteAction, checkAuthAction, fetchFavoritesAction, loginAction, logoutAction, postReviewAction } from './api-actions';

describe('Асинхронные операции с авторизацией', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    localStorage.clear();
    saveToken('session-token');
    const state = makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user: USER } });
    state.favorites = { ...state.favorites, status: 'loaded' };
    state.offers = { ...state.offers, offers: [OFFER] };
    state.offer = { id: OFFER.id, requestId: null, status: 'loaded', data: OFFER_PAGE_DATA };
    environment = createApiStore(state);
  });
  afterEach(() => {
    environment.adapter.restore();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  describe('Проверка авторизации', () => {
    it('Завершает проверку гостевым статусом, если localStorage недоступен', async () => {
      environment.store.dispatch(requireAuthorization(AuthorizationStatus.Unknown));
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('Storage is unavailable', 'SecurityError');
      });
      environment.adapter.onGet('/login').reply(401);
      const result = await environment.store.dispatch(checkAuthAction());
      expect(checkAuthAction.rejected.match(result)).toBe(true);
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    });

    it('Получает пользователя, сохраняет токен и загружает избранное', async () => {
      environment.adapter.onGet('/login').reply(200, { ...USER, token: 'checked-token' });
      environment.adapter.onGet('/favorite').reply(200, [FAVORITE_OFFER]);
      const result = await environment.store.dispatch(checkAuthAction());
      expect(checkAuthAction.fulfilled.match(result)).toBe(true);
      expect(environment.store.getState().user).toEqual({ user: USER, authorizationStatus: AuthorizationStatus.Auth });
      expect(getToken()).toBe('checked-token');
      await waitFor(() => expect(environment.store.getState().favorites.offers).toEqual([FAVORITE_OFFER]));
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
    const credentials = { email: USER.email, password: 'password123' };

    it('Возвращает ошибку входа, если браузер не позволяет сохранить сеанс', async () => {
      environment.store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Storage is full', 'QuotaExceededError');
      });
      environment.adapter.onPost('/login').reply(200, { ...USER, token: 'new-token' });
      const result = await environment.store.dispatch(loginAction(credentials));
      expect(loginAction.rejected.match(result)).toBe(true);
      expect(result.payload).toBe('Could not sign in. Please try again.');
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    });

    it('Передаёт email и пароль, сохраняет токен и загружает избранное', async () => {
      environment.adapter.onPost('/login').reply(200, { ...USER, token: 'login-token' });
      environment.adapter.onGet('/favorite').reply(200, [FAVORITE_OFFER]);
      const result = await environment.store.dispatch(loginAction(credentials));
      expect(loginAction.fulfilled.match(result)).toBe(true);
      expect(JSON.parse(environment.adapter.history.post[0].data as string)).toEqual(credentials);
      expect(environment.store.getState().user).toEqual({ user: USER, authorizationStatus: AuthorizationStatus.Auth });
      expect(getToken()).toBe('login-token');
      await waitFor(() => expect(environment.store.getState().favorites.offers).toEqual([FAVORITE_OFFER]));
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
    it('Завершает сеанс, даже если локальное хранилище недоступно', async () => {
      vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new DOMException('Storage is unavailable', 'SecurityError');
      });
      environment.adapter.onDelete('/logout').reply(204);
      const result = await environment.store.dispatch(logoutAction());
      expect(logoutAction.fulfilled.match(result)).toBe(true);
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    });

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
      environment.adapter.onGet('/favorite').reply(200, [FAVORITE_OFFER]);
      const result = await environment.store.dispatch(fetchFavoritesAction());
      expect(fetchFavoritesAction.fulfilled.match(result)).toBe(true);
      expect(result.payload).toEqual([FAVORITE_OFFER]);
      expect(environment.store.getState().favorites.offers).toEqual([FAVORITE_OFFER]);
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
      const pending = createPendingResponse();
      environment.adapter.onGet('/favorite').reply(() => pending.response);
      const request = environment.store.dispatch(fetchFavoritesAction());
      const duplicate = await environment.store.dispatch(fetchFavoritesAction());
      expect(duplicate).toMatchObject({ meta: { condition: true } });
      expect(environment.adapter.history.get).toHaveLength(1);
      pending.resolve([200, [FAVORITE_OFFER]]);
      await request;
    });

    it('Не применяет ответ от предыдущего сеанса', async () => {
      const pending = createPendingResponse();
      environment.adapter.onGet('/favorite').reply(() => pending.response);
      const request = environment.store.dispatch(fetchFavoritesAction());
      saveToken('another-session');
      pending.resolve([200, [FAVORITE_OFFER]]);
      const result = await request;
      expect(fetchFavoritesAction.rejected.match(result)).toBe(true);
      expect(environment.store.getState().favorites.offers).toEqual([]);
      expect(getToken()).toBe('another-session');
    });
  });

  describe('Изменение избранного', () => {
    it.each([true, false])('Передаёт серверу состояние избранного %s и обновляет предложение', async (isFavorite) => {
      const updatedOffer = { ...OFFER, isFavorite };
      const path = `/favorite/${OFFER.id}/${Number(isFavorite)}`;
      environment.adapter.onPost(path).reply(200, updatedOffer);
      const result = await environment.store.dispatch(changeFavoriteAction({ offerId: OFFER.id, isFavorite }));
      expect(changeFavoriteAction.fulfilled.match(result)).toBe(true);
      expect(environment.adapter.history.post.map((request) => request.url)).toEqual([path]);
      expect(environment.store.getState().offers.offers[0].isFavorite).toBe(isFavorite);
      expect(environment.store.getState().offer.data?.offer.isFavorite).toBe(isFavorite);
      expect(environment.store.getState().favorites.offers).toEqual(isFavorite ? [FAVORITE_OFFER] : []);
      expect(environment.store.getState().favorites.pendingIds).toEqual([]);
    });

    it('Удаляет токен и сбрасывает авторизацию при ответе 401', async () => {
      environment.adapter.onPost(`/favorite/${OFFER.id}/1`).reply(401);
      const result = await environment.store.dispatch(changeFavoriteAction({ offerId: OFFER.id, isFavorite: true }));
      expect(result.payload).toBe('unauthorized');
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
      expect(getToken()).toBe('');
    });

    it('Сохраняет исходное предложение и снимает блокировку при ошибке', async () => {
      environment.adapter.onPost(`/favorite/${OFFER.id}/1`).networkError();
      const result = await environment.store.dispatch(changeFavoriteAction({ offerId: OFFER.id, isFavorite: true }));
      expect(result.payload).toBe('error');
      expect(environment.store.getState().offers.offers[0]).toEqual(OFFER);
      expect(environment.store.getState().favorites.pendingIds).toEqual([]);
    });

    it('Не отправляет повторный запрос для того же предложения', async () => {
      const pending = createPendingResponse();
      environment.adapter.onPost(`/favorite/${OFFER.id}/1`).reply(() => pending.response);
      const request = environment.store.dispatch(changeFavoriteAction({ offerId: OFFER.id, isFavorite: true }));
      const duplicate = await environment.store.dispatch(changeFavoriteAction({ offerId: OFFER.id, isFavorite: true }));
      expect(duplicate).toMatchObject({ meta: { condition: true } });
      expect(environment.adapter.history.post).toHaveLength(1);
      pending.resolve([200, FAVORITE_OFFER]);
      await request;
    });
  });

  describe('Отправка отзыва', () => {
    const data = { offerId: OFFER.id, comment: REVIEW.comment, rating: 5 as const };

    it('Передаёт текст и рейтинг и добавляет ответ сервера к отзывам предложения', async () => {
      const newReview = { ...REVIEW, id: 'new-review' };
      environment.adapter.onPost(`/comments/${OFFER.id}`).reply(200, newReview);
      const result = await environment.store.dispatch(postReviewAction(data));
      expect(postReviewAction.fulfilled.match(result)).toBe(true);
      expect(JSON.parse(environment.adapter.history.post[0].data as string)).toEqual({ comment: data.comment, rating: data.rating });
      expect(environment.store.getState().offer.data?.reviews).toEqual([newReview, REVIEW]);
    });

    it('Возвращает подробности ошибки и сохраняет старые отзывы', async () => {
      environment.adapter.onPost(`/comments/${OFFER.id}`).reply(400, { details: [{ messages: ['Недопустимый текст'] }] });
      const result = await environment.store.dispatch(postReviewAction(data));
      expect(postReviewAction.rejected.match(result)).toBe(true);
      expect(result.payload).toBe('Недопустимый текст');
      expect(environment.store.getState().offer.data?.reviews).toEqual([REVIEW]);
    });

    it('Сбрасывает сеанс при ответе 401', async () => {
      environment.adapter.onPost(`/comments/${OFFER.id}`).reply(401);
      const result = await environment.store.dispatch(postReviewAction(data));
      expect(postReviewAction.rejected.match(result)).toBe(true);
      expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
      expect(getToken()).toBe('');
    });

    it('Возвращает сообщение при сетевой ошибке', async () => {
      environment.adapter.onPost(`/comments/${OFFER.id}`).networkError();
      const result = await environment.store.dispatch(postReviewAction(data));
      expect(result.payload).toBe('Could not submit review. Please try again.');
    });
  });
});
