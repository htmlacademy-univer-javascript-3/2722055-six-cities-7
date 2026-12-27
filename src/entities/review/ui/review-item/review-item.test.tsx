import { render, screen } from '@testing-library/react';
import { REVIEW } from '../../../../test-utils/fixtures';
import ReviewItem from './review-item';

describe('Отрисовка отзыва', () => {
  it('Отображает автора, аватар, комментарий, оценку и дату', () => {
    const { container } = render(<ReviewItem {...REVIEW} />);
    expect(screen.getByText(REVIEW.user.name)).toBeInTheDocument();
    expect(screen.getByText(REVIEW.comment)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Reviews avatar' })).toHaveAttribute('src', REVIEW.user.avatarUrl);
    expect(screen.getByText('June 2026')).toHaveAttribute('datetime', REVIEW.date);
    expect(container.querySelector('.reviews__stars > span')).toHaveStyle({ width: '100%' });
  });
});
