import type { CityName, FavoriteOffer } from '../../../../types';
import FavoriteCard from '../favorite-card';

type FavoriteListPropType = {
  groups: Partial<Record<CityName, FavoriteOffer[]>>;
  cities: CityName[];
};

function FavoriteList({ groups, cities }: FavoriteListPropType) {
  return (
    <ul className="favorites__list">
      {cities.map((cityName) => (
        <li key={cityName} className="favorites__locations-items">
          <div className="favorites__locations locations locations--current">
            <div className="locations__item">
              <span className="locations__item-link">
                <span>{cityName}</span>
              </span>
            </div>
          </div>
          <div className="favorites__places">
            {groups[cityName]?.map((offer) => (
              <FavoriteCard key={offer.id} offer={offer} />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default FavoriteList;
