// js/form.js

import { resetEditor } from './editor.js';

const MAX_HASHTAGS_COUNT = 5;
const MAX_HASHTAG_LENGTH = 20;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_REGEX = /^#[a-zа-яё0-9]+$/i;

const bodyElement = document.body;
const uploadFormElement = document.querySelector('.img-upload__form');
const fileInputElement = uploadFormElement.querySelector('.img-upload__input');
const overlayElement = uploadFormElement.querySelector('.img-upload__overlay');
const cancelButtonElement = uploadFormElement.querySelector('.img-upload__cancel');
const hashtagsInputElement = uploadFormElement.querySelector('.text__hashtags');
const descriptionInputElement = uploadFormElement.querySelector('.text__description');

const pristine = new Pristine(uploadFormElement, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__error-text',
});

const parseHashtags = (value) => {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return [];
  }
  return trimmedValue.split(/\s+/);
};

const isHashtagsFormatValid = (value) => {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return true;
  }

  if (/\s{2,}/.test(trimmedValue)) {
    return false;
  }

  const hashtags = trimmedValue.split(' ');
  return hashtags.every((tag) => HASHTAG_REGEX.test(tag) && tag.length <= MAX_HASHTAG_LENGTH);
};

const isHashtagsCountValid = (value) => parseHashtags(value).length <= MAX_HASHTAGS_COUNT;

const isHashtagsUnique = (value) => {
  const lowerCaseTags = parseHashtags(value).map((tag) => tag.toLowerCase());
  return new Set(lowerCaseTags).size === lowerCaseTags.length;
};

const isDescriptionValid = (value) => value.length <= MAX_COMMENT_LENGTH;

pristine.addValidator(
  hashtagsInputElement,
  isHashtagsFormatValid,
  `Хэш-тег должен начинаться с #, содержать только буквы и цифры, длина до ${MAX_HASHTAG_LENGTH} символов, разделение — одним пробелом`,
  2,
  true
);

pristine.addValidator(
  hashtagsInputElement,
  isHashtagsCountValid,
  `Нельзя указать больше ${MAX_HASHTAGS_COUNT} хэш-тегов`,
  1,
  true
);

pristine.addValidator(
  hashtagsInputElement,
  isHashtagsUnique,
  'Хэш-теги не должны повторяться',
  3,
  true
);

pristine.addValidator(
  descriptionInputElement,
  isDescriptionValid,
  `Длина комментария не должна превышать ${MAX_COMMENT_LENGTH} символов`,
  1,
  true
);

const isTextFieldFocused = () =>
  document.activeElement === hashtagsInputElement ||
  document.activeElement === descriptionInputElement;

const onDocumentKeydown = (evt) => {
  if (evt.key === 'Escape') {
    if (isTextFieldFocused()) {
      evt.stopPropagation();
      return;
    }
    evt.preventDefault();
    closeUploadForm();
  }
};

const onCancelButtonClick = () => {
  closeUploadForm();
};

const onFileInputChange = () => {
  if (!fileInputElement.value) {
    return;
  }
  openUploadForm();
};

const onFormSubmit = (evt) => {
  const isValid = pristine.validate();
  if (!isValid) {
    evt.preventDefault();
  }
};

function openUploadForm() {
  resetEditor();
  overlayElement.classList.remove('hidden');
  bodyElement.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
  cancelButtonElement.addEventListener('click', onCancelButtonClick);
}

function closeUploadForm() {
  overlayElement.classList.add('hidden');
  bodyElement.classList.remove('modal-open');
  uploadFormElement.reset();
  fileInputElement.value = '';
  pristine.reset();
  resetEditor();
  document.removeEventListener('keydown', onDocumentKeydown);
  cancelButtonElement.removeEventListener('click', onCancelButtonClick);
}

const initUploadForm = () => {
  fileInputElement.addEventListener('change', onFileInputChange);
  uploadFormElement.addEventListener('submit', onFormSubmit);
};

export { initUploadForm };
