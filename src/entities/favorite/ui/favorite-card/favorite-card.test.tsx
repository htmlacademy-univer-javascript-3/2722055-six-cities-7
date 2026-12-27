import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { FAVORITE_OFFER } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import FavoriteCard from './favorite-card';

describe('Отрисовка карточки избранного предложения', () => {
  it.each([{ rating: 3.1, width: '60%' }, { rating: 4.5, width: '100%' }])('Округляет рейтинг $rating до целых звёзд', ({ rating, width }) => {
    const { container } = renderWithProviders(<FavoriteCard offer={{ ...FAVORITE_OFFER, rating }} />);
    expect(container.querySelector('.place-card__stars > span')).toHaveStyle({ width });
  });

  it.each([0, 1])('Открывает предложение по ссылке с индексом %s', async (index) => {
    renderWithProviders(<Routes><Route path="/" element={<FavoriteCard offer={FAVORITE_OFFER} />} /><Route path="/offer/:id" element={<h1>Страница предложения</h1>} /></Routes>);
    await userEvent.click(screen.getAllByRole('link', { name: FAVORITE_OFFER.title })[index]);
    expect(screen.getByRole('heading', { name: 'Страница предложения' })).toBeInTheDocument();
  });

  it('Отображает данные сохранённого предложения и активную кнопку избранного', () => {
    renderWithProviders(<FavoriteCard offer={FAVORITE_OFFER} />);
    expect(screen.getByRole('heading', { name: FAVORITE_OFFER.title })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: FAVORITE_OFFER.title })).toHaveAttribute('src', FAVORITE_OFFER.previewImage);
    expect(screen.getByText(`€${FAVORITE_OFFER.price}`)).toBeInTheDocument();
    expect(screen.getByText(FAVORITE_OFFER.type)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'In bookmarks' })).toHaveAttribute('aria-pressed', 'true');
    screen.getAllByRole('link', { name: FAVORITE_OFFER.title }).forEach((link) =>
      expect(link).toHaveAttribute('href', `/offer/${FAVORITE_OFFER.id}`),
    );
  });

  it('Не отображает премиальную отметку для обычного предложения', () => {
    renderWithProviders(<FavoriteCard offer={{ ...FAVORITE_OFFER, isPremium: false }} />);
    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });
});
