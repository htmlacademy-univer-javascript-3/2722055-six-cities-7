import { useEffect } from 'react';
import classNames from 'classnames';
import { Navigate, useParams } from 'react-router-dom';
import BookmarkButton from '../../components/bookmark-button';
import Header from '../../components/header/header';
import Spinner from '../../components/spinner';
import { AuthorizationStatus, ErrorMessage, OfferLimit, RatingConfig, RequestStatus } from '../../consts';
import { OfferList, OfferReviewForm } from '../../entities/offer';
import ReviewList from '../../entities/review/ui/review-list';
import Map from '../../entities/map/ui';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { ROUTES } from '../../routes/config';
import { fetchOfferAction } from '../../store/api-actions';
import { selectOfferCity, selectOfferPage, selectOfferPoints } from '../../store/offer/selectors';
import { selectAuthorizationStatus } from '../../store/user/selectors';

function OfferPage() {
  const { id } = useParams();
  const page = useAppSelector(selectOfferPage);
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const city = useAppSelector(selectOfferCity);
  const points = useAppSelector(selectOfferPoints);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (id) {
      const request = dispatch(fetchOfferAction(id));
      return () => request.abort();
    }
  }, [dispatch, id]);

  if (!id) {
    return <Navigate to={ROUTES.notFound.create()} replace />;
  }

  if (page.id !== id || page.status === RequestStatus.Idle || page.status === RequestStatus.Loading) {
    return <Spinner />;
  }

  if (page.status === RequestStatus.NotFound) {
    return <Navigate to={ROUTES.notFound.create()} replace />;
  }

  if (page.status === RequestStatus.Error || !page.data) {
    return (
      <div className="page">
        <Header />
        <main className="page__main container">
          <p role="alert">{ErrorMessage.OfferLoading}</p>
        </main>
      </div>
    );
  }

  const { offer, nearbyOffers, reviews } = page.data;

  return (
    <div className="page">
      <Header />

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.slice(0, OfferLimit.GalleryImageCount).map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img className="offer__image" src={image} alt={offer.title} />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">
                  {offer.title}
                </h1>
                <BookmarkButton offerId={offer.id} isFavorite={offer.isFavorite} isOffer />
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span style={{ width: `${Math.round(offer.rating) * RatingConfig.PercentPerStar}%` }}></span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {offer.type.charAt(0).toUpperCase() + offer.type.slice(1)}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {offer.bedrooms} {offer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {offer.maxAdults} {offer.maxAdults === 1 ? 'adult' : 'adults'}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((good) => (
                    <li className="offer__inside-item" key={good}>{good}</li>
                  ))}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className={classNames('offer__avatar-wrapper', 'user__avatar-wrapper', {
                    'offer__avatar-wrapper--pro': offer.host.isPro,
                  })}
                  >
                    <img
                      className="offer__avatar user__avatar"
                      src={offer.host.avatarUrl}
                      width="74"
                      height="74"
                      alt="Host avatar"
                    />
                  </div>
                  <span className="offer__user-name">{offer.host.name}</span>
                  {offer.host.isPro && <span className="offer__user-status">Pro</span>}
                </div>
                <div className="offer__description">
                  <p className="offer__text">
                    {offer.description}
                  </p>
                </div>
              </div>
              <section className="offer__reviews reviews">
                <ReviewList reviews={reviews} />
                {authorizationStatus === AuthorizationStatus.Auth && (
                  <OfferReviewForm offerId={offer.id} key={offer.id} />
                )}
              </section>
            </div>
            <section className="offer__map map">
              {city && <Map city={city} points={points} activeOfferId={offer.id} />}
            </section>
          </div>
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">
              Other places in the neighbourhood
            </h2>
            <OfferList offers={nearbyOffers.slice(0, OfferLimit.NearbyOfferCount)} isNear />
          </section>
        </div>
      </main>
    </div>
  );
}

export default OfferPage;
