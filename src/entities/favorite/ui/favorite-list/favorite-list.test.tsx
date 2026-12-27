import { screen } from '@testing-library/react';
import { FAVORITE_OFFER } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import FavoriteList from './favorite-list';

describe('Отрисовка списка избранного', () => {
  it('Отображает сохранённые предложения с группировкой по городам', () => {
    const secondOffer = { ...FAVORITE_OFFER, id: 'amsterdam-offer', title: 'Amsterdam room', city: { ...FAVORITE_OFFER.city, name: 'Amsterdam' as const } };
    renderWithProviders(<FavoriteList groups={{ Paris: [FAVORITE_OFFER], Amsterdam: [secondOffer] }} cities={['Paris', 'Amsterdam']} />);
    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Paris' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: FAVORITE_OFFER.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: secondOffer.title })).toBeInTheDocument();
  });

  it('Отображает пустой список без сохранённых предложений', () => {
    renderWithProviders(<FavoriteList groups={{}} cities={[]} />);
    expect(screen.getByRole('list')).toBeEmptyDOMElement();
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });
});
