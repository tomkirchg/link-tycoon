const OFFICE_COUNT = 8;
const officeImages = new Array(OFFICE_COUNT);
let emblemImage = null;

function loadImage(src) {
  const img = new Image();
  img._failed = false;
  img.onerror = () => { img._failed = true; };
  img.src = src;
  return img;
}

const JUDGE_URLS = ['assets/art/judges/growth.jpg', 'assets/art/judges/algo.jpg', 'assets/art/judges/drh.jpg', 'assets/art/judges/ex.jpg'];
const judgeImages = [];

function initArt() {
  for (let i = 0; i < OFFICE_COUNT; i++) {
    officeImages[i] = loadImage(`assets/art/offices/rank${i}.jpg`);
  }
  emblemImage = loadImage('assets/art/emblem_corponet.jpg');
  for (let i = 0; i < JUDGE_URLS.length; i++) judgeImages[i] = loadImage(JUDGE_URLS[i]);
}

initArt();

function isReady(img) {
  return Boolean(img && !img._failed && img.complete && img.naturalWidth > 0);
}

export function getOfficeArt(rankId) {
  const idx = Math.max(0, Math.min(OFFICE_COUNT - 1, rankId | 0));
  const img = officeImages[idx];
  return isReady(img) ? img : null;
}

export function getEmblemArt() {
  return isReady(emblemImage) ? emblemImage : null;
}

export function getCoverTransform(img, w, h, out) {
  const iw = img.naturalWidth || 1280;
  const ih = img.naturalHeight || 720;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  out.dx = (w - dw) * 0.5;
  out.dy = (h - dh) * 0.5;
  out.dw = dw;
  out.dh = dh;
  return out;
}

const _cover = { dx: 0, dy: 0, dw: 0, dh: 0 };

export function drawCoverImage(ctx, img, w, h, alpha = 1) {
  if (!isReady(img) || alpha <= 0.001) return false;
  getCoverTransform(img, w, h, _cover);
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * alpha;
  ctx.drawImage(img, _cover.dx, _cover.dy, _cover.dw, _cover.dh);
  ctx.globalAlpha = prev;
  return true;
}
