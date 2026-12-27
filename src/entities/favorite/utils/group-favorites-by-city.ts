import type { CityName, FavoriteOffer } from '../../../types';

export function groupFavoritesByCity(
  offers: FavoriteOffer[],
): Partial<Record<CityName, FavoriteOffer[]>> {
  return offers.reduce<Partial<Record<CityName, FavoriteOffer[]>>>(
    (groups, offer) => {
      const cityName = offer.city.name;
      (groups[cityName] ??= []).push(offer);
      return groups;
    },
    {},
  );
}
