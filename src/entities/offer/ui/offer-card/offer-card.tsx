import { memo } from 'react';
import classNames from 'classnames';
import { Link } from 'react-router-dom';
import BookmarkButton from '../../../../components/bookmark-button';
import type { Offer, OfferHoverHandler } from '../../../../types';
import { RatingConfig } from '../../../../consts';
import { ROUTES } from '../../../../routes/config';

type OfferCardProps = {
  offer: Offer;
  isNear?: boolean;
  onActiveOfferChange?: OfferHoverHandler;
};

function OfferCard({ offer, isNear, onActiveOfferChange }: OfferCardProps) {
  const prefix = isNear ? 'near-places' : 'cities';
  const handleOfferCardMouseEnter = () => onActiveOfferChange?.(offer.id);
  const handleOfferCardMouseLeave = () => onActiveOfferChange?.(null);
  return (
    <article
      className={classNames(`${prefix}__card`, 'place-card')}
      onMouseEnter={handleOfferCardMouseEnter}
      onMouseLeave={handleOfferCardMouseLeave}
    >
      {offer.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div
        className={classNames(
          `${prefix}__image-wrapper`,
          'place-card__image-wrapper',
        )}
      >
        <Link to={ROUTES.offer.create(offer.id)}>
          <img
            className="place-card__image"
            src={offer.previewImage}
            width="260"
            height="200"
            alt="Place image"
          />
        </Link>
      </div>
      <div className="place-card__info">
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offer.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <BookmarkButton offerId={offer.id} isFavorite={offer.isFavorite} />
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: `${Math.round(offer.rating) * RatingConfig.PercentPerStar}%` }}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={ROUTES.offer.create(offer.id)}>{offer.title}</Link>
        </h2>
        <p className="place-card__type">{offer.type}</p>
      </div>
    </article>
  );
}

const MemoizedOfferCard = memo(OfferCard);

export default MemoizedOfferCard;
