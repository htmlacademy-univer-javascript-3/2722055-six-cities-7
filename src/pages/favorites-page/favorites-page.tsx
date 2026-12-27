import classNames from 'classnames';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/header/header';
import Spinner from '../../components/spinner';
import { FavoriteList } from '../../entities/favorite';
import { routes } from '../../routes/config/routes';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { fetchFavoritesAction } from '../../store/api-actions';
import { selectFavoriteCities, selectFavoriteGroups, selectFavoritesStatus } from '../../store/favorites/selectors';

function FavoritesPage() {
  const grouped = useAppSelector(selectFavoriteGroups);
  const cities = useAppSelector(selectFavoriteCities);
  const status = useAppSelector(selectFavoritesStatus);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchFavoritesAction());
  }, [dispatch]);

  if (status === 'idle' || status === 'loading') {
    return <Spinner />;
  }
  const isEmpty = status === 'loaded' && cities.length === 0;

  return (
    <div className={classNames('page', { 'page--favorites-empty': isEmpty })}>
      <Header />

      <main className={classNames('page__main', 'page__main--favorites', { 'page__main--favorites-empty': isEmpty })}>
        <div className="page__favorites-container container">
          <section className={classNames('favorites', { 'favorites--empty': isEmpty })}>
            <h1 className={isEmpty ? 'visually-hidden' : 'favorites__title'}>{isEmpty ? 'Favorites (empty)' : 'Saved listing'}</h1>
            {status === 'error' && (
              <p role="alert">Could not load favorites. Please try again later.</p>
            )}
            {isEmpty && (
              <div className="favorites__status-wrapper">
                <b className="favorites__status">Nothing yet saved</b>
                <p className="favorites__status-description">Save properties to narrow down search or plan your future trips.</p>
              </div>
            )}
            {status !== 'error' && cities.length > 0 && (
              <FavoriteList cities={cities} grouped={grouped} />
            )}
          </section>
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to={routes.main.create()}>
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
