import { render, screen } from '@testing-library/react';
import { REVIEW } from '../../../../test-utils/fixtures';
import ReviewList from './review-list';

describe('Отрисовка списка отзывов', () => {
  it('Показывает десять самых новых отзывов, сохраняя общее количество и исходный порядок данных', () => {
    const reviews = Array.from({ length: 12 }, (_, index) => ({
      ...REVIEW,
      id: `review-${index}`,
      comment: `Отзыв ${index}`,
      date: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
    }));
    const original = [...reviews];
    render(<ReviewList reviews={reviews} />);
    expect(screen.getByRole('heading', { name: 'Reviews · 12' })).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(10);
    expect(items[0]).toHaveTextContent('Отзыв 11');
    expect(items[9]).toHaveTextContent('Отзыв 2');
    expect(screen.queryByText('Отзыв 0')).not.toBeInTheDocument();
    expect(reviews).toEqual(original);
    expect(items.map((item) => item.querySelector('time')?.dateTime)).toEqual(original.slice(2).reverse().map((item) => item.date));
  });

  it('Отображает количество отзывов и все отзывы', () => {
    const secondReview = { ...REVIEW, id: 'review-2', comment: 'Another review' };
    render(<ReviewList reviews={[REVIEW, secondReview]} />);
    expect(screen.getByRole('heading', { name: 'Reviews · 2' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText(REVIEW.comment)).toBeInTheDocument();
    expect(screen.getByText(secondReview.comment)).toBeInTheDocument();
  });

  it('Отображает нулевое количество отзывов для пустого списка', () => {
    render(<ReviewList reviews={[]} />);
    expect(screen.getByRole('heading', { name: 'Reviews · 0' })).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});
