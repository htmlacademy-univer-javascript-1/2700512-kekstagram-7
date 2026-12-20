const picturesContainer = document.querySelector('.pictures');
const pictureTemplate = document.querySelector('#picture').content.querySelector('.picture');

const clearThumbnails = () => {
  picturesContainer.querySelectorAll('.picture').forEach((picture) => picture.remove());
};

const createThumbnail = ({ url, description, likes, comments }, onThumbnailClick) => {
  const thumbnailElement = pictureTemplate.cloneNode(true);
  const imageElement = thumbnailElement.querySelector('.picture__img');

  imageElement.src = url;
  imageElement.alt = description;
  thumbnailElement.querySelector('.picture__likes').textContent = likes;
  thumbnailElement.querySelector('.picture__comments').textContent = comments.length;

  thumbnailElement.addEventListener('click', (evt) => {
    evt.preventDefault();
    onThumbnailClick({ url, description, likes, comments });
  });

  return thumbnailElement;
};

const renderThumbnails = (photos, onThumbnailClick) => {
  clearThumbnails();

  const fragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    fragment.appendChild(createThumbnail(photo, onThumbnailClick));
  });

  picturesContainer.appendChild(fragment);
};

export { renderThumbnails };
