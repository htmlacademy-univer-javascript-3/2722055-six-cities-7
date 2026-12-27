import { screen } from '@testing-library/react';
import { AuthorizationStatus } from '../../consts';
import { FAVORITE_OFFER, USER } from '../../test-utils/fixtures';
import { renderWithProviders } from '../../test-utils/render';
import { makeState } from '../../test-utils/state';
import UserNav from './user-nav';

describe('Отрисовка навигации пользователя', () => {
  it('Отображает ссылку на вход для гостя', () => {
    renderWithProviders(<UserNav />);
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('Отображает почту, счётчик избранного, ссылку на профиль и кнопку выхода для авторизованного пользователя', () => {
    const state = makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user: USER } });
    state.favorites = { ...state.favorites, status: 'loaded', offers: [FAVORITE_OFFER] };
    const { container } = renderWithProviders(<UserNav />, state);
    expect(screen.getByText(USER.email)).toBeInTheDocument();
    expect(screen.getByText(USER.email).closest('a')).toHaveAttribute('href', '/favorites');
    expect(container.querySelector('.header__favorite-count')).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
  });
});
