import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { createApiStore, renderWithApi } from '../../test-utils/integration';
import { renderWithProviders } from '../../test-utils/render';
import NotFoundPage from './not-found-page';

describe('Отрисовка страницы 404', () => {
  it('Возвращает на главную страницу при нажатии на ссылку', async () => {
    const environment = createApiStore();
    renderWithApi(<Routes><Route path="/404" element={<NotFoundPage />} /><Route path="/" element={<h1>Главная страница</h1>} /></Routes>, environment, '/404');
    await userEvent.click(screen.getByRole('link', { name: 'Back to Home page' }));
    expect(screen.getByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
    environment.adapter.restore();
  });

  it('Отображает сообщение 404 и ссылку на главную страницу', () => {
    renderWithProviders(<NotFoundPage />);
    expect(screen.getByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home page' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });
});
