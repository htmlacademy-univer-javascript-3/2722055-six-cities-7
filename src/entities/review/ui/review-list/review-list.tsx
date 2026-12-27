import { memo } from 'react';
import type { Review } from '../../../../types';
import ReviewItem from '../review-item';

function ReviewList({ reviews }: { reviews: Review[] }) {
  const recentReviews = [...reviews].sort((firstReview, secondReview) => Date.parse(secondReview.date) - Date.parse(firstReview.date)).slice(0, 10);
  return (
    <>
      <h2 className="reviews__title">
        Reviews &middot; <span className="reviews__amount">{reviews.length}</span>
      </h2>
      <ul className="reviews__list">
        {recentReviews.map((item) => (
          <ReviewItem {...item} key={item.id} />
        ))}
      </ul>
    </>
  );
}

const MemoizedReviewList = memo(ReviewList);

export default MemoizedReviewList;
