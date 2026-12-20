// js/form.js

import { resetEditor } from './editor.js';
import { sendData } from './api.js';
import { showSuccessMessage, showErrorMessage } from './message.js';

const MAX_HASHTAGS_COUNT = 5;
const MAX_HASHTAG_LENGTH = 20;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_REGEX = /^#[a-zа-яё0-9]+$/i;
const FILE_TYPES = ['gif', 'jpg', 'jpeg', 'png', 'webp'];

const SubmitButtonText = {
  IDLE: 'Опубликовать',
  SENDING: 'Публикую...',
};

const bodyElement = document.body;
const uploadFormElement = document.querySelector('.img-upload__form');
const fileInputElement = uploadFormElement.querySelector('.img-upload__input');
const overlayElement = uploadFormElement.querySelector('.img-upload__overlay');
const cancelButtonElement = uploadFormElement.querySelector('.img-upload__cancel');
const submitButtonElement = uploadFormElement.querySelector('.img-upload__submit');
const hashtagsInputElement = uploadFormElement.querySelector('.text__hashtags');
const descriptionInputElement = uploadFormElement.querySelector('.text__description');
const previewImageElement = uploadFormElement.querySelector('.img-upload__preview img');
const effectsPreviewElements = uploadFormElement.querySelectorAll('.effects__preview');
const defaultPreviewSrc = previewImageElement.getAttribute('src');

let currentObjectUrl = null;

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

const toggleSubmitButton = (isDisabled) => {
  submitButtonElement.disabled = isDisabled;
  submitButtonElement.textContent = isDisabled
    ? SubmitButtonText.SENDING
    : SubmitButtonText.IDLE;
};

const resetPhotoPreview = () => {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  previewImageElement.src = defaultPreviewSrc;
  effectsPreviewElements.forEach((element) => {
    element.style.backgroundImage = '';
  });
};

const applyPhotoPreview = (file) => {
  resetPhotoPreview();
  currentObjectUrl = URL.createObjectURL(file);
  previewImageElement.src = currentObjectUrl;
  effectsPreviewElements.forEach((element) => {
    element.style.backgroundImage = `url(${currentObjectUrl})`;
  });
};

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
  const file = fileInputElement.files[0];
  if (!file) {
    return;
  }

  const fileName = file.name.toLowerCase();
  const isImage = FILE_TYPES.some((type) => fileName.endsWith(type));
  if (!isImage) {
    fileInputElement.value = '';
    return;
  }

  openUploadForm();
  applyPhotoPreview(file);
};

const onFormReset = () => {
  fileInputElement.value = '';
  pristine.reset();
  resetEditor();
};

const onFormSubmit = async (evt) => {
  evt.preventDefault();

  const isValid = pristine.validate();
  if (!isValid) {
    return;
  }

  toggleSubmitButton(true);

  try {
    await sendData(new FormData(uploadFormElement));
    closeUploadForm();
    showSuccessMessage();
  } catch (err) {
    showErrorMessage();
  } finally {
    toggleSubmitButton(false);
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
  resetPhotoPreview();
  document.removeEventListener('keydown', onDocumentKeydown);
  cancelButtonElement.removeEventListener('click', onCancelButtonClick);
}

const initUploadForm = () => {
  fileInputElement.addEventListener('change', onFileInputChange);
  uploadFormElement.addEventListener('submit', onFormSubmit);
  uploadFormElement.addEventListener('reset', onFormReset);
};

export { initUploadForm };
