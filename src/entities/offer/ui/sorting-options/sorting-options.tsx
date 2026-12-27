import { memo, useState } from 'react';
import classNames from 'classnames';
import { SORT_OPTIONS } from '../../consts';
import type { SortType } from '../../consts';

type SortingOptionsProps = {
  sortType: SortType;
  onSortChange: (sortType: SortType) => void;
};

function SortingOptions({ sortType, onSortChange }: SortingOptionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const handleSortingToggleButtonClick = () => setIsOpen(!isOpen);

  return (
    <form className="places__sorting" action="#" method="get">
      <span className="places__sorting-caption">Sort by </span>
      <button
        className="places__sorting-type button"
        type="button"
        aria-expanded={isOpen}
        onClick={handleSortingToggleButtonClick}
      >
        {sortType}
        <svg className="places__sorting-arrow" width="7" height="4">
          <use href="#icon-arrow-select"></use>
        </svg>
      </button>
      <ul
        className={classNames('places__options', 'places__options--custom', {
          'places__options--opened': isOpen,
        })}
      >
        {SORT_OPTIONS.map((option) => {
          const handleSortingOptionButtonClick = () => {
            onSortChange(option);
            setIsOpen(false);
          };
          return (
            <li
              className={classNames('places__option', {
                'places__option--active': option === sortType,
              })}
              key={option}
            >
              <button
                className="button"
                type="button"
                onClick={handleSortingOptionButtonClick}
              >
                {option}
              </button>
            </li>
          );
        })}
      </ul>
    </form>
  );
}

const MemoizedSortingOptions = memo(SortingOptions);

export default MemoizedSortingOptions;
