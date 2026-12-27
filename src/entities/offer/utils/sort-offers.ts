import type { Offer } from '../../../types';
import { SortOption } from '../consts';
import type { SortType } from '../consts';

export function sortOffers(offers: Offer[], sortType: SortType): Offer[] {
  switch (sortType) {
    case SortOption.PriceLowToHigh:
      return [...offers].sort((firstOffer, secondOffer) => firstOffer.price - secondOffer.price);
    case SortOption.PriceHighToLow:
      return [...offers].sort((firstOffer, secondOffer) => secondOffer.price - firstOffer.price);
    case SortOption.TopRatedFirst:
      return [...offers].sort((firstOffer, secondOffer) => secondOffer.rating - firstOffer.rating);
    default:
      return offers;
  }
}
