import { Fragment, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { RATINGS } from '../../consts';
import type { RatingValueType } from '../../../../types';
import { ErrorMessage, RatingConfig, ReviewLimit } from '../../../../consts';
import { useAppDispatch, useMountedRef } from '../../../../hooks';
import { postReviewAction } from '../../../../store/api-actions';

type OfferReviewFormProps = {
  offerId: string;
};

function OfferReviewForm({ offerId }: OfferReviewFormProps) {
  const [reviewText, setReviewText] = useState<string>('');
  const [rating, setRating] = useState<RatingValueType>(RatingConfig.Empty);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const isMountedRef = useMountedRef();
  const comment = reviewText.trim();
  const isReviewValid = rating !== RatingConfig.Empty
    && comment.length >= ReviewLimit.MinimumLength && comment.length <= ReviewLimit.MaximumLength;
  const handleReviewTextareaChange = (event: ChangeEvent<HTMLTextAreaElement>) => setReviewText(event.target.value);

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !isReviewValid) {
      return;
    }
    setIsSubmitting(true);
    setError(null);
    dispatch(postReviewAction({ offerId, comment, rating })).then((result) => {
      if (!isMountedRef.current) {
        return;
      }
      if (postReviewAction.fulfilled.match(result)) {
        setReviewText('');
        setRating(RatingConfig.Empty);
      } else {
        setError(result.payload || ErrorMessage.ReviewSubmission);
      }
      setIsSubmitting(false);
    });
  };

  return (
    <form className="reviews__form form" onSubmit={handleFormSubmit}>
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>
      <div className="reviews__rating-form form__rating">
        {RATINGS.map(({ value, title }) => {
          const handleRatingInputChange = () => setRating(value);
          return (
            <Fragment key={value}>
              <input
                className="form__rating-input visually-hidden"
                name="rating"
                value={value}
                id={`${value}-stars`}
                type="radio"
                checked={rating === value}
                disabled={isSubmitting}
                onChange={handleRatingInputChange}
              />
              <label
                htmlFor={`${value}-stars`}
                className="reviews__rating-label form__rating-label"
                title={title}
              >
                <svg className="form__star-image" width="37" height="33">
                  <use href="#icon-star" />
                </svg>
              </label>
            </Fragment>
          );
        })}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={reviewText}
        disabled={isSubmitting}
        onChange={handleReviewTextareaChange}
      />
      {error && <p role="alert">{error}</p>}
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set
          <span className="reviews__star">rating</span> and describe your stay
          with at least
          <b className="reviews__text-amount">{ReviewLimit.MinimumLength} characters</b>, but no more than {ReviewLimit.MaximumLength} characters.
        </p>
        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={isSubmitting || !isReviewValid}
        >
          Submit
        </button>
      </div>
    </form>
  );
}

export default OfferReviewForm;
