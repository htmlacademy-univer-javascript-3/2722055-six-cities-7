import { memo } from 'react';
import classNames from 'classnames';
import type { Offer, OfferHoverHandler } from '../../../../types';
import OfferCard from '../offer-card';

type OfferListProps = {
  offers: Offer[];
  isNear?: boolean;
  onActiveOfferChange?: OfferHoverHandler;
};

function OfferList({ offers, isNear, onActiveOfferChange }: OfferListProps) {
  return (
    <div
      className={classNames(
        isNear ? 'near-places__list' : 'cities__places-list',
        'places__list',
        'tabs__content',
      )}
    >
      {offers.map((offer) => (
        <OfferCard
          offer={offer}
          isNear={isNear}
          key={offer.id}
          onActiveOfferChange={onActiveOfferChange}
        />
      ))}
    </div>
  );
}

const MemoizedOfferList = memo(OfferList);

export default MemoizedOfferList;
