import { memo } from 'react';
import type { Review } from '../../../../types';
import { ReviewLimit } from '../../../../consts';
import ReviewItem from '../review-item';

type ReviewListProps = {
  reviews: Review[];
};

function ReviewList({ reviews }: ReviewListProps) {
  const recentReviews = [...reviews].sort((firstReview, secondReview) => Date.parse(secondReview.date) - Date.parse(firstReview.date)).slice(0, ReviewLimit.VisibleCount);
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
