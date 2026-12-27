import { Link } from 'react-router-dom';
import BookmarkButton from '../../../../components/bookmark-button';
import { ROUTES } from '../../../../routes/config';
import type { FavoriteOffer } from '../../../../types';
import { RatingConfig } from '../../../../consts';

type FavoriteCardProps = {
  offer: FavoriteOffer;
};

function FavoriteCard({ offer }: FavoriteCardProps) {
  return (
    <article className="favorites__card place-card">
      {offer.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className="favorites__image-wrapper place-card__image-wrapper">
        <Link to={ROUTES.offer.create(offer.id)}>
          <img
            className="place-card__image"
            src={offer.previewImage}
            width="150"
            height="110"
            alt={offer.title}
          />
        </Link>
      </div>
      <div className="favorites__card-info place-card__info">
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offer.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <BookmarkButton offerId={offer.id} isFavorite={offer.isFavorite} />
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: `${Math.round(offer.rating) * RatingConfig.PercentPerStar}%` }} />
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

export default FavoriteCard;
