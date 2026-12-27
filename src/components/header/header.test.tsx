import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { AuthorizationStatus } from '../../consts';
import { USER } from '../../test-utils/fixtures';
import { createApiStore, renderWithApi } from '../../test-utils/integration';
import { renderWithProviders } from '../../test-utils/render';
import { makeState } from '../../test-utils/state';
import Header from './header';

describe('Шапка страницы', () => {
  it('Показывает гостю логотип и ссылку входа', () => {
    renderWithProviders(<Header />);
    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: '6 cities logo' })).toHaveAttribute('href', '/');
    expect(within(header).getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('Показывает авторизованному пользователю email и кнопку выхода', () => {
    renderWithProviders(<Header />, makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user: USER } }));
    expect(screen.getByRole('link', { name: new RegExp(USER.email) })).toHaveAttribute('href', '/favorites');
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it('Отмечает логотип главной страницы активным', () => {
    renderWithProviders(<Header isMain />);
    expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveClass('header__logo-link--active');
  });

  it('Возвращает на главную страницу при нажатии на логотип', async () => {
    const environment = createApiStore();
    renderWithApi(<Routes><Route path="/other" element={<Header />} /><Route path="/" element={<h1>Главная страница</h1>} /></Routes>, environment, '/other');
    await userEvent.click(screen.getByRole('link', { name: '6 cities logo' }));
    expect(screen.getByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
    environment.adapter.restore();
  });
});
