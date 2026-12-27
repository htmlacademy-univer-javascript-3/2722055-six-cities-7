import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, Route, Routes } from 'react-router-dom';
import { AuthorizationStatus } from '../../consts';
import { FAVORITE_OFFER, OFFER, USER } from '../../test-utils/fixtures';
import { createApiStore, createPendingResponse, renderWithApi } from '../../test-utils/integration';
import { makeState } from '../../test-utils/state';
import UserNav from '../user-nav';
import BookmarkButton from './bookmark-button';

describe('Взаимодействие с кнопкой избранного', () => {
  let environment: ReturnType<typeof createApiStore>;

  beforeEach(() => {
    localStorage.clear();
    const state = makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user: USER } });
    state.favorites = { ...state.favorites, status: 'loaded' };
    state.offers = { ...state.offers, offers: [OFFER] };
    environment = createApiStore(state);
  });
  afterEach(() => {
    environment.adapter.restore();
    localStorage.clear();
  });

  it('Перенаправляет гостя на страницу входа без запроса к серверу', async () => {
    environment.adapter.restore();
    environment = createApiStore();
    renderWithApi(<Routes><Route path="/" element={<BookmarkButton offerId={OFFER.id} isFavorite={false} />} /><Route path="/login" element={<h1>Вход</h1>} /></Routes>, environment);
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument();
    expect(environment.adapter.history.post).toHaveLength(0);
  });

  it('Добавляет и удаляет предложение, обновляя кнопку, список и счётчик', async () => {
    environment.adapter.onPost(`/favorite/${OFFER.id}/1`).reply(200, FAVORITE_OFFER);
    environment.adapter.onPost(`/favorite/${OFFER.id}/0`).reply(200, OFFER);
    const { container } = renderWithApi(<><UserNav /><BookmarkButton offerId={OFFER.id} isFavorite={false} /></>, environment);
    await userEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));
    expect(await screen.findByRole('button', { name: 'In bookmarks' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('.header__favorite-count')).toHaveTextContent('1');
    expect(environment.store.getState().favorites.offers).toEqual([FAVORITE_OFFER]);
    expect(environment.store.getState().offers.offers[0].isFavorite).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'In bookmarks' }));
    expect(await screen.findByRole('button', { name: 'To bookmarks' })).toHaveAttribute('aria-pressed', 'false');
    expect(container.querySelector('.header__favorite-count')).toHaveTextContent('0');
    expect(environment.store.getState().favorites.offers).toEqual([]);
    expect(environment.store.getState().offers.offers[0].isFavorite).toBe(false);
    expect(environment.adapter.history.post.map((request) => request.url)).toEqual([`/favorite/${OFFER.id}/1`, `/favorite/${OFFER.id}/0`]);
  });

  it('Блокирует повторное нажатие и меняет состояние только после успешного ответа', async () => {
    const pending = createPendingResponse();
    environment.adapter.onPost(`/favorite/${OFFER.id}/1`).reply(() => pending.response);
    renderWithApi(<BookmarkButton offerId={OFFER.id} isFavorite={false} />, environment);
    const button = screen.getByRole('button');
    await userEvent.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(environment.adapter.history.post).toHaveLength(1);
    await act(async () => {
      pending.resolve([200, FAVORITE_OFFER]);
      await pending.response;
    });
    await waitFor(() => expect(button).toBeEnabled());
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('Показывает ошибку, сохраняет состояние кнопки и позволяет повторить запрос', async () => {
    environment.adapter.onPost(`/favorite/${OFFER.id}/1`).replyOnce(500);
    environment.adapter.onPost(`/favorite/${OFFER.id}/1`).reply(200, FAVORITE_OFFER);
    renderWithApi(<BookmarkButton offerId={OFFER.id} isFavorite={false} />, environment);
    await userEvent.click(screen.getByRole('button'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not update favorites');
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button'));
    await screen.findByRole('button', { name: 'In bookmarks' });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('Перенаправляет на вход при истечении авторизации', async () => {
    environment.adapter.onPost(`/favorite/${OFFER.id}/1`).reply(401);
    renderWithApi(<Routes><Route path="/" element={<BookmarkButton offerId={OFFER.id} isFavorite={false} />} /><Route path="/login" element={<h1>Вход</h1>} /></Routes>, environment);
    await userEvent.click(screen.getByRole('button'));
    expect(await screen.findByRole('heading', { name: 'Вход' })).toBeInTheDocument();
    expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
  });

  it('Не перенаправляет после ответа на запрос, если пользователь уже ушёл со страницы', async () => {
    const pending = createPendingResponse();
    environment.adapter.onPost(`/favorite/${OFFER.id}/1`).reply(() => pending.response);
    renderWithApi(
      <Routes>
        <Route path="/" element={<><BookmarkButton offerId={OFFER.id} isFavorite={false} /><Link to="/other">Уйти со страницы</Link></>} />
        <Route path="/other" element={<h1>Другая страница</h1>} />
        <Route path="/login" element={<h1>Вход</h1>} />
      </Routes>, environment,
    );
    await userEvent.click(screen.getByRole('button'));
    await userEvent.click(screen.getByRole('link', { name: 'Уйти со страницы' }));
    await act(async () => {
      pending.resolve([401, {}]);
      await pending.response;
    });
    await waitFor(() => expect(environment.store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth));
    expect(screen.getByRole('heading', { name: 'Другая страница' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Вход' })).not.toBeInTheDocument();
  });
});
