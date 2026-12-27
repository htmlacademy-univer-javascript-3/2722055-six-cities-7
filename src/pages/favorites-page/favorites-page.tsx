import classNames from 'classnames';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ErrorMessage, RequestStatus } from '../../consts';
import Header from '../../components/header/header';
import Spinner from '../../components/spinner';
import { FavoriteList } from '../../entities/favorite';
import { ROUTES } from '../../routes/config';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { fetchFavoritesAction } from '../../store/api-actions';
import { selectFavoriteCities, selectFavoriteGroups, selectFavoritesStatus } from '../../store/favorites/selectors';

function FavoritesPage() {
  const groups = useAppSelector(selectFavoriteGroups);
  const cities = useAppSelector(selectFavoriteCities);
  const status = useAppSelector(selectFavoritesStatus);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchFavoritesAction());
  }, [dispatch]);

  if (status === RequestStatus.Idle || status === RequestStatus.Loading) {
    return <Spinner />;
  }
  const isEmpty = status === RequestStatus.Loaded && cities.length === 0;

  return (
    <div className={classNames('page', { 'page--favorites-empty': isEmpty })}>
      <Header />

      <main className={classNames('page__main', 'page__main--favorites', { 'page__main--favorites-empty': isEmpty })}>
        <div className="page__favorites-container container">
          <section className={classNames('favorites', { 'favorites--empty': isEmpty })}>
            <h1 className={isEmpty ? 'visually-hidden' : 'favorites__title'}>{isEmpty ? 'Favorites (empty)' : 'Saved listing'}</h1>
            {status === RequestStatus.Error && (
              <p role="alert">{ErrorMessage.FavoritesLoading}</p>
            )}
            {isEmpty && (
              <div className="favorites__status-wrapper">
                <b className="favorites__status">Nothing yet saved</b>
                <p className="favorites__status-description">Save properties to narrow down search or plan your future trips.</p>
              </div>
            )}
            {status !== RequestStatus.Error && cities.length > 0 && (
              <FavoriteList cities={cities} groups={groups} />
            )}
          </section>
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to={ROUTES.main.create()}>
          <img
            className="footer__logo"
            src="img/logo.svg"
            alt="6 cities logo"
            width="64"
            height="33"
          />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;
