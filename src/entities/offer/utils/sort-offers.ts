import type { Offer } from '../../../types';
import type { SortType } from '../consts/sorting';

export function sortOffers(offers: Offer[], sortType: SortType): Offer[] {
  switch (sortType) {
    case 'Price: low to high':
      return [...offers].sort((firstOffer, secondOffer) => firstOffer.price - secondOffer.price);
    case 'Price: high to low':
      return [...offers].sort((firstOffer, secondOffer) => secondOffer.price - firstOffer.price);
    case 'Top rated first':
      return [...offers].sort((firstOffer, secondOffer) => secondOffer.rating - firstOffer.rating);
    default:
      return offers;
  }
}
