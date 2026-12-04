// js/big-picture.js

const COMMENTS_PER_PAGE = 5;

const bigPictureElement = document.querySelector('.big-picture');
const bigPictureImg = bigPictureElement.querySelector('.big-picture__img img');
const likesCountElement = bigPictureElement.querySelector('.likes-count');
const commentsCountElement = bigPictureElement.querySelector('.comments-count');
const commentsListElement = bigPictureElement.querySelector('.social__comments');
const captionElement = bigPictureElement.querySelector('.social__caption');
const commentCountBlock = bigPictureElement.querySelector('.social__comment-count');
const shownCommentsElement = commentCountBlock.querySelector('.social__comment-shown-count');
const totalCommentsElement = commentCountBlock.querySelector('.social__comment-total-count');
const commentsLoaderBlock = bigPictureElement.querySelector('.comments-loader');
const closeButtonElement = bigPictureElement.querySelector('.big-picture__cancel');
const bodyElement = document.body;

let currentComments = [];
let shownCommentsCount = 0;

const createCommentElement = ({ avatar, name, message }) => {
  const commentItem = document.createElement('li');
  commentItem.classList.add('social__comment');

  const avatarImg = document.createElement('img');
  avatarImg.classList.add('social__picture');
  avatarImg.src = avatar;
  avatarImg.alt = name;
  avatarImg.width = 35;
  avatarImg.height = 35;

  const textParagraph = document.createElement('p');
  textParagraph.classList.add('social__text');
  textParagraph.textContent = message;

  commentItem.append(avatarImg, textParagraph);
  return commentItem;
};

const updateCommentCountDisplay = () => {
  if (shownCommentsElement && totalCommentsElement) {
    shownCommentsElement.textContent = shownCommentsCount;
    totalCommentsElement.textContent = currentComments.length;
  } else {
    commentCountBlock.textContent = `${shownCommentsCount} из ${currentComments.length} комментариев`;
  }
};

const renderNextComments = () => {
  const nextComments = currentComments.slice(shownCommentsCount, shownCommentsCount + COMMENTS_PER_PAGE);
  const fragment = document.createDocumentFragment();

  nextComments.forEach((comment) => {
    fragment.appendChild(createCommentElement(comment));
  });

  commentsListElement.appendChild(fragment);
  shownCommentsCount += nextComments.length;

  updateCommentCountDisplay();

  if (shownCommentsCount >= currentComments.length) {
    commentsLoaderBlock.classList.add('hidden');
  } else {
    commentsLoaderBlock.classList.remove('hidden');
  }
};

const onCommentsLoaderClick = () => {
  renderNextComments();
};

const onDocumentKeydown = (evt) => {
  if (evt.key === 'Escape') {
    evt.preventDefault();
    closeBigPicture();
  }
};

const onCloseButtonClick = () => {
  closeBigPicture();
};

function closeBigPicture() {
  bigPictureElement.classList.add('hidden');
  bodyElement.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  commentsLoaderBlock.removeEventListener('click', onCommentsLoaderClick);
  closeButtonElement.removeEventListener('click', onCloseButtonClick);
}

const openBigPicture = ({ url, likes, comments, description }) => {
  bigPictureElement.classList.remove('hidden');
  bodyElement.classList.add('modal-open');
  commentCountBlock.classList.remove('hidden');
  commentsLoaderBlock.classList.remove('hidden');

  bigPictureImg.src = url;
  bigPictureImg.alt = description;
  likesCountElement.textContent = likes;
  commentsCountElement.textContent = comments.length;
  captionElement.textContent = description;

  currentComments = comments;
  shownCommentsCount = 0;
  commentsListElement.innerHTML = '';

  renderNextComments();

  document.addEventListener('keydown', onDocumentKeydown);
  commentsLoaderBlock.addEventListener('click', onCommentsLoaderClick);
  closeButtonElement.addEventListener('click', onCloseButtonClick);
};

export { openBigPicture };
