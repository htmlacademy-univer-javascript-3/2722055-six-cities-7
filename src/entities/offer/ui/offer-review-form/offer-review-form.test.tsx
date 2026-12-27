import { screen } from '@testing-library/react';
import { OFFER } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import OfferReviewForm from './offer-review-form';

describe('Отрисовка формы отзыва', () => {
  it('Отображает пустое поле отзыва и пять невыбранных оценок', () => {
    renderWithProviders(<OfferReviewForm offerId={OFFER.id} />);
    expect(screen.getByRole('textbox', { name: 'Your review' })).toHaveValue('');
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    screen.getAllByRole('radio').forEach((input) => expect(input).not.toBeChecked());
  });

  it('Отображает инструкцию к отзыву и неактивную кнопку отправки', () => {
    renderWithProviders(<OfferReviewForm offerId={OFFER.id} />);
    expect(screen.getByText('50 characters')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
