import { useState } from 'react';
import classNames from 'classnames';
import { useNavigate } from 'react-router-dom';
import { AuthorizationStatus, ErrorMessage, RequestError, RequestStatus } from '../../consts';
import { useAppDispatch, useAppSelector, useMountedRef } from '../../hooks';
import { ROUTES } from '../../routes/config';
import { changeFavoriteAction } from '../../store/api-actions';
import { selectIsFavoritePending, selectIsOfferBookmarked, selectFavoritesStatus } from '../../store/favorites/selectors';
import { selectAuthorizationStatus } from '../../store/user/selectors';

type BookmarkButtonProps = {
  offerId: string;
  isFavorite: boolean;
  isOffer?: boolean;
};

const BookmarkConfig = {
  Offer: { Prefix: 'offer', IconWidth: 31, IconHeight: 33 },
  Card: { Prefix: 'place-card', IconWidth: 18, IconHeight: 19 },
} as const;

function BookmarkButton({ offerId, isFavorite, isOffer = false }: BookmarkButtonProps) {
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const isPending = useAppSelector((state) => selectIsFavoritePending(state, offerId));
  const favoritesStatus = useAppSelector(selectFavoritesStatus);
  const isBookmarked = useAppSelector((state) => selectIsOfferBookmarked(state, offerId, isFavorite));
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isMountedRef = useMountedRef();
  const [hasError, setHasError] = useState(false);
  const config = isOffer ? BookmarkConfig.Offer : BookmarkConfig.Card;
  const prefix = config.Prefix;

  const handleBookmarkButtonClick = () => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(ROUTES.login.create());
      return;
    }
    setHasError(false);
    dispatch(changeFavoriteAction({ offerId, isFavorite: !isBookmarked })).then((result) => {
      if (!isMountedRef.current) {
        return;
      }
      if (changeFavoriteAction.rejected.match(result)) {
        if (result.payload === RequestError.Unauthorized) {
          navigate(ROUTES.login.create());
        } else {
          setHasError(true);
        }
      }
    });
  };

  return (
    <>
      <button
        className={classNames(`${prefix}__bookmark-button`, 'button', {
          [`${prefix}__bookmark-button--active`]: isBookmarked,
        })}
        type="button"
        aria-pressed={isBookmarked}
        disabled={isPending || favoritesStatus === RequestStatus.Loading}
        onClick={handleBookmarkButtonClick}
      >
        <svg className={`${prefix}__bookmark-icon`} width={config.IconWidth} height={config.IconHeight}>
          <use href="#icon-bookmark" />
        </svg>
        <span className="visually-hidden">{isBookmarked ? 'In bookmarks' : 'To bookmarks'}</span>
      </button>
      {hasError && <span role="alert">{ErrorMessage.FavoriteUpdate}</span>}
    </>
  );
}

export default BookmarkButton;
