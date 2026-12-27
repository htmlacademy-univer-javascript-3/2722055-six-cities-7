export const SortOption = {
  Popular: 'Popular',
  PriceLowToHigh: 'Price: low to high',
  PriceHighToLow: 'Price: high to low',
  TopRatedFirst: 'Top rated first',
} as const;

export const SORT_OPTIONS = Object.values(SortOption);
export type SortType = (typeof SortOption)[keyof typeof SortOption];
