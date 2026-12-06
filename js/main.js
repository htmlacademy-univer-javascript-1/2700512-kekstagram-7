// js/main.js

import { getSimilarPhotos } from './data.js';
import { renderThumbnails } from './thumbnails.js';
import { openBigPicture } from './big-picture.js';
import { initUploadForm } from './form.js';
import { initEditor } from './editor.js';

initUploadForm();
initEditor();

const photos = getSimilarPhotos();
renderThumbnails(photos, openBigPicture);
