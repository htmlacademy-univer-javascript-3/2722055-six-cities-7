import { useCallback, useMemo, useState } from 'react';
import classNames from 'classnames';
import EmptyOffers from '../../components/empty-offers';
import Header from '../../components/header/header';
import type { City } from '../../types';
import CityList from '../../entities/city/ui/city-list';
import { OfferList, SortingOptions } from '../../entities/offer';
import { SortOption } from '../../entities/offer/consts';
import type { SortType } from '../../entities/offer/consts';
import { sortOffers } from '../../entities/offer/utils';
import Map from '../../entities/map/ui/map';
import { CITIES } from '../../consts';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { changeCity } from '../../store/action';
import { selectCity, selectCityOffers } from '../../store/offers/selectors';

function MainPage() {
  const [sortType, setSortType] = useState<SortType>(SortOption.Popular);
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const city = useAppSelector(selectCity);
  const cityOffers = useAppSelector(selectCityOffers);
  const dispatch = useAppDispatch();
  const offers = useMemo(() => sortOffers(cityOffers, sortType), [cityOffers, sortType]);
  const isEmpty = offers.length === 0;
  const points = useMemo(() => cityOffers.map((offer) => ({
    id: offer.id,
    title: offer.title,
    latitude: offer.location.latitude,
    longitude: offer.location.longitude,
  })), [cityOffers]);

  const handleCityChange = useCallback((selectedCity: City) => {
    setActiveOfferId(null);
    dispatch(changeCity(selectedCity));
  }, [dispatch]);

  return (
    <div className="page page--gray page--main">
      <Header isMain />

      <main
        className={classNames('page__main', 'page__main--index', {
          'page__main--index-empty': isEmpty,
        })}
      >
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <section className="locations container">
            <CityList
              cities={CITIES}
              selectedCity={city.title}
              onCityChange={handleCityChange}
            />
          </section>
        </div>

        <div className="cities">
          {isEmpty ? <EmptyOffers cityName={city.title} /> : (
            <div className="cities__places-container container">
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">
                  {offers.length} places to stay in {city.title}
                </b>
                <SortingOptions sortType={sortType} onSortChange={setSortType} />
                <OfferList offers={offers} onActiveOfferChange={setActiveOfferId} />
              </section>
              <div className="cities__right-section">
                <section className="cities__map map" aria-label="Offers on the map">
                  <Map city={city} points={points} activeOfferId={activeOfferId} />
                </section>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MainPage;
