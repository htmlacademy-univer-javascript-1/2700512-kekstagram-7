// js/message.js

const ERROR_MESSAGE_TIMEOUT = 5000;

const successTemplate = document.querySelector('#success').content.querySelector('.success');
const errorTemplate = document.querySelector('#error').content.querySelector('.error');

let activeMessageElement = null;
let onSuccessCallback = null;

const hideMessage = () => {
  if (!activeMessageElement) {
    return;
  }

  activeMessageElement.remove();
  activeMessageElement = null;
  document.removeEventListener('keydown', onDocumentKeydown, true);
  document.removeEventListener('click', onDocumentClick);
};

function onDocumentKeydown(evt) {
  if (evt.key === 'Escape') {
    evt.preventDefault();
    evt.stopPropagation();
    hideMessage();
  }
}

function onDocumentClick(evt) {
  if (!activeMessageElement) {
    return;
  }

  const inner = activeMessageElement.querySelector('.success__inner, .error__inner');
  if (inner && !inner.contains(evt.target)) {
    hideMessage();
  }
}

const showMessage = (template, buttonSelector, onClose = null) => {
  hideMessage();

  const messageElement = template.cloneNode(true);
  const buttonElement = messageElement.querySelector(buttonSelector);

  messageElement.style.zIndex = '100';
  document.body.append(messageElement);
  activeMessageElement = messageElement;
  onSuccessCallback = onClose;

  buttonElement.addEventListener('click', () => {
    hideMessage();
    if (onSuccessCallback) {
      onSuccessCallback();
    }
  });

  document.addEventListener('keydown', onDocumentKeydown, true);
  document.addEventListener('click', onDocumentClick);
};

const showSuccessMessage = (onClose) => {
  showMessage(successTemplate, '.success__button', onClose);
};

const showErrorMessage = () => {
  showMessage(errorTemplate, '.error__button');
};

const showLoadErrorMessage = (message) => {
  const existingBanner = document.querySelector('.data-error');
  if (existingBanner) {
    existingBanner.remove();
  }

  const errorBanner = document.createElement('div');
  errorBanner.classList.add('data-error');
  errorBanner.style.cssText = [
    'position: fixed',
    'top: 0',
    'left: 0',
    'right: 0',
    'z-index: 100',
    'padding: 12px 20px',
    'background-color: #ff4d4d',
    'color: #ffffff',
    'font-size: 16px',
    'text-align: center',
  ].join(';');
  errorBanner.textContent = message;
  document.body.append(errorBanner);

  setTimeout(() => {
    errorBanner.remove();
  }, ERROR_MESSAGE_TIMEOUT);
};

export { showSuccessMessage, showErrorMessage, showLoadErrorMessage };
