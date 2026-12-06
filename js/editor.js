// js/editor.js

const SCALE_STEP = 25;
const MIN_SCALE = 25;
const MAX_SCALE = 100;
const DEFAULT_SCALE = 100;

const EFFECTS = {
  none: {
    filter: 'none',
    unit: '',
    slider: { min: 0, max: 100, step: 1, start: 100 },
  },
  chrome: {
    filter: 'grayscale',
    unit: '',
    slider: { min: 0, max: 1, step: 0.1, start: 1 },
  },
  sepia: {
    filter: 'sepia',
    unit: '',
    slider: { min: 0, max: 1, step: 0.1, start: 1 },
  },
  marvin: {
    filter: 'invert',
    unit: '%',
    slider: { min: 0, max: 100, step: 1, start: 100 },
  },
  phobos: {
    filter: 'blur',
    unit: 'px',
    slider: { min: 0, max: 3, step: 0.1, start: 3 },
  },
  heat: {
    filter: 'brightness',
    unit: '',
    slider: { min: 1, max: 3, step: 0.1, start: 3 },
  },
};

const smallerButtonElement = document.querySelector('.scale__control--smaller');
const biggerButtonElement = document.querySelector('.scale__control--bigger');
const scaleValueElement = document.querySelector('.scale__control--value');
const previewImageElement = document.querySelector('.img-upload__preview img');

const effectLevelContainer = document.querySelector('.img-upload__effect-level');
const effectLevelInputElement = document.querySelector('.effect-level__value');
const sliderElement = document.querySelector('.effect-level__slider');
const effectsListElement = document.querySelector('.effects__list');

let currentEffect = 'none';
let isSliderInitialized = false;

const applyScale = (value) => {
  scaleValueElement.value = `${value}%`;
  previewImageElement.style.transform = `scale(${value / 100})`;
};

const onSmallerButtonClick = () => {
  const currentValue = parseInt(scaleValueElement.value, 10);
  const nextValue = Math.max(MIN_SCALE, currentValue - SCALE_STEP);
  applyScale(nextValue);
};

const onBiggerButtonClick = () => {
  const currentValue = parseInt(scaleValueElement.value, 10);
  const nextValue = Math.min(MAX_SCALE, currentValue + SCALE_STEP);
  applyScale(nextValue);
};

const applyEffectStyle = (level) => {
  const effectConfig = EFFECTS[currentEffect] || EFFECTS.none;

  if (currentEffect === 'none') {
    previewImageElement.style.filter = '';
    effectLevelContainer.classList.add('hidden');
    effectLevelInputElement.value = '';
    return;
  }

  effectLevelContainer.classList.remove('hidden');
  effectLevelInputElement.value = level;
  previewImageElement.style.filter = `${effectConfig.filter}(${level}${effectConfig.unit})`;
};

const updateSliderForEffect = (effectName) => {
  currentEffect = effectName;
  const effectConfig = EFFECTS[currentEffect] || EFFECTS.none;

  if (!isSliderInitialized && window.noUiSlider) {
    window.noUiSlider.create(sliderElement, {
      range: {
        min: effectConfig.slider.min,
        max: effectConfig.slider.max,
      },
      start: effectConfig.slider.start,
      step: effectConfig.slider.step,
      connect: 'lower',
    });

    sliderElement.noUiSlider.on('update', (values) => {
      const level = Number(values[0]);
      applyEffectStyle(level);
    });

    isSliderInitialized = true;
  }

  if (isSliderInitialized) {
    sliderElement.noUiSlider.updateOptions({
      range: {
        min: effectConfig.slider.min,
        max: effectConfig.slider.max,
      },
      start: effectConfig.slider.start,
      step: effectConfig.slider.step,
    }, false);

    sliderElement.noUiSlider.set(effectConfig.slider.start);
  }

  applyEffectStyle(effectConfig.slider.start);
};

const onEffectsChange = (evt) => {
  const targetRadio = evt.target.closest('.effects__radio');
  if (!targetRadio) {
    return;
  }
  updateSliderForEffect(targetRadio.value);
};

const resetEditor = () => {
  applyScale(DEFAULT_SCALE);
  updateSliderForEffect('none');
};

const initEditor = () => {
  smallerButtonElement.addEventListener('click', onSmallerButtonClick);
  biggerButtonElement.addEventListener('click', onBiggerButtonClick);
  effectsListElement.addEventListener('change', onEffectsChange);
  resetEditor();
};

export { initEditor, resetEditor };
