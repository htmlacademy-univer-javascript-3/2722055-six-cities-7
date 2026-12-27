import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NEARBY_OFFER, OFFER } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import OfferList from './offer-list';

describe('Отрисовка списка предложений', () => {
  it('Передаёт обработчик наведения каждой карточке списка', async () => {
    const onHover = vi.fn();
    renderWithProviders(<OfferList offers={[OFFER, NEARBY_OFFER]} onActiveOfferChange={onHover} />);
    const cards = screen.getAllByRole('article');
    await userEvent.hover(cards[1]);
    expect(onHover).toHaveBeenLastCalledWith(NEARBY_OFFER.id);
    await userEvent.unhover(cards[1]);
    expect(onHover).toHaveBeenLastCalledWith(null);
    await userEvent.hover(cards[0]);
    expect(onHover).toHaveBeenLastCalledWith(OFFER.id);
  });

  it('Отображает каждое предложение', () => {
    renderWithProviders(<OfferList offers={[OFFER, NEARBY_OFFER]} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: OFFER.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: NEARBY_OFFER.title })).toBeInTheDocument();
    screen.getAllByRole('article').forEach((card) => expect(card).toHaveClass('cities__card'));
  });

  it('Отображает пустой список без карточек', () => {
    const { container } = renderWithProviders(<OfferList offers={[]} />);
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(container.querySelector('.cities__places-list')).toBeInTheDocument();
  });

  it('Отображает вариант списка соседних предложений', () => {
    const { container } = renderWithProviders(<OfferList offers={[OFFER]} isNear />);
    expect(container.querySelector('.near-places__list')).toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveClass('near-places__card');
  });
});
