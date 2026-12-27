import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { OFFER } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import OfferCard from './offer-card';

describe('Отрисовка карточки предложения', () => {
  it.each([{ rating: 3.1, width: '60%' }, { rating: 4.5, width: '100%' }])('Округляет рейтинг $rating до целых звёзд', ({ rating, width }) => {
    const { container } = renderWithProviders(<OfferCard offer={{ ...OFFER, rating }} />);
    expect(container.querySelector('.place-card__stars > span')).toHaveStyle({ width });
  });

  it('Передаёт идентификатор при наведении и сбрасывает его при уходе курсора', async () => {
    const onHover = vi.fn();
    renderWithProviders(<OfferCard offer={OFFER} onActiveOfferChange={onHover} />);
    await userEvent.hover(screen.getByRole('article'));
    expect(onHover).toHaveBeenLastCalledWith(OFFER.id);
    await userEvent.unhover(screen.getByRole('article'));
    expect(onHover).toHaveBeenLastCalledWith(null);
    expect(onHover).toHaveBeenCalledTimes(2);
  });

  it.each([OFFER.title, 'Place image'])('Открывает предложение по ссылке %s', async (name) => {
    renderWithProviders(<Routes><Route path="/" element={<OfferCard offer={OFFER} />} /><Route path="/offer/:id" element={<h1>Страница предложения</h1>} /></Routes>);
    await userEvent.click(screen.getByRole('link', { name }));
    expect(screen.getByRole('heading', { name: 'Страница предложения' })).toBeInTheDocument();
  });

  it('Отображает данные предложения и ссылки на страницу с подробностями', () => {
    renderWithProviders(<OfferCard offer={OFFER} />);
    expect(screen.getByRole('heading', { name: OFFER.title })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: OFFER.title })).toHaveAttribute('href', `/offer/${OFFER.id}`);
    expect(screen.getByRole('img', { name: 'Place image' })).toHaveAttribute('src', OFFER.previewImage);
    expect(screen.getByText(`€${OFFER.price}`)).toBeInTheDocument();
    expect(screen.getByText(OFFER.type)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'To bookmarks' })).toBeInTheDocument();
  });

  it.each([true, false])('Отображает премиальную отметку только при премиальном статусе %s', (isPremium) => {
    renderWithProviders(<OfferCard offer={{ ...OFFER, isPremium }} />);
    expect(screen.queryByText('Premium') !== null).toBe(isPremium);
  });

  it('Отображает вариант карточки соседнего предложения', () => {
    renderWithProviders(<OfferCard offer={OFFER} isNear />);
    expect(screen.getByRole('article')).toHaveClass('near-places__card');
  });
});
