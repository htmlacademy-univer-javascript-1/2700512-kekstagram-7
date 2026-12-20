const RANDOM_PHOTOS_COUNT = 10;
const DEBOUNCE_DELAY = 500;
const ACTIVE_BUTTON_CLASS = 'img-filters__button--active';
const INACTIVE_FILTERS_CLASS = 'img-filters--inactive';

const FilterId = {
  DEFAULT: 'filter-default',
  RANDOM: 'filter-random',
  DISCUSSED: 'filter-discussed',
};

const filtersContainer = document.querySelector('.img-filters');
const filtersForm = filtersContainer.querySelector('.img-filters__form');

const debounce = (callback, timeoutDelay = DEBOUNCE_DELAY) => {
  let timeoutId;

  return (...rest) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback.apply(this, rest), timeoutDelay);
  };
};

const shuffleArray = (items) => {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

const compareByComments = (photoA, photoB) => photoB.comments.length - photoA.comments.length;

const getFilteredPhotos = (photos, filterId) => {
  switch (filterId) {
    case FilterId.RANDOM:
      return shuffleArray(photos).slice(0, RANDOM_PHOTOS_COUNT);
    case FilterId.DISCUSSED:
      return [...photos].sort(compareByComments);
    case FilterId.DEFAULT:
    default:
      return [...photos];
  }
};

const initFilters = (photos, onFilterChange) => {
  filtersContainer.classList.remove(INACTIVE_FILTERS_CLASS);

  const debouncedChange = debounce((filterId) => {
    onFilterChange(getFilteredPhotos(photos, filterId));
  }, DEBOUNCE_DELAY);

  filtersForm.addEventListener('click', (evt) => {
    const button = evt.target.closest('.img-filters__button');
    if (!button) {
      return;
    }

    const currentActive = filtersForm.querySelector(`.${ACTIVE_BUTTON_CLASS}`);
    if (currentActive) {
      currentActive.classList.remove(ACTIVE_BUTTON_CLASS);
    }
    button.classList.add(ACTIVE_BUTTON_CLASS);

    debouncedChange(button.id);
  });
};

export { initFilters };
