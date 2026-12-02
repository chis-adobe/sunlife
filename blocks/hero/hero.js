import { createDynamicMediaPicture } from '../../scripts/scripts.js';

/**
 * Smart crops defined on hero assets in AEM Assets (Dynamic Media), widest first.
 * The browser switches crop as the viewport crosses each breakpoint.
 */
const SMART_CROPS = [
  { media: '(width >= 1200px)', smartcrop: 'Wide', size: [1600, 500] },
  { media: '(width >= 900px)', smartcrop: 'Desktop', size: [1200, 500] },
  { media: '(width >= 600px)', smartcrop: 'Tablet', size: [900, 600] },
  { smartcrop: 'Mobile', size: [720, 600] },
];

/**
 * Replaces a Dynamic Media picture with one that serves the asset's smart crop for each
 * breakpoint. If the asset has no such crops, falls back to the regular rendition.
 * @param {Element} block The hero block
 */
function decorateSmartCrops(block) {
  const picture = block.querySelector('picture[data-dm]');
  const img = picture?.querySelector('img');
  if (!img) return;
  const { src, alt } = img;
  const eager = img.loading === 'eager';
  const cropped = createDynamicMediaPicture(src, alt, eager, SMART_CROPS);
  cropped.dataset.smartcrop = 'true';
  cropped.querySelector('img').addEventListener('error', () => {
    cropped.replaceWith(createDynamicMediaPicture(src, alt, true));
  }, { once: true });
  picture.replaceWith(cropped);
}

/**
 * Panel variant (`Hero (panel)`): splits the authored content into a media row and a
 * text-panel row so CSS can stack them on mobile and overlay the panel on desktop.
 * Accepts either one cell (picture + text) or separate image / text rows.
 * @param {Element} block The hero block
 */
function decoratePanel(block) {
  const picture = block.querySelector('picture');
  const cells = [...block.querySelectorAll(':scope > div > div')];
  let mediaRow = cells.find((cell) => cell.querySelector('picture') && !cell.textContent.trim())
    ?.parentElement;

  if (!mediaRow && picture) {
    // picture shares a cell with the text: move it (and an otherwise empty <p>) to its own row
    const holder = picture.parentElement;
    const node = holder.tagName === 'P' && holder.children.length === 1 && !holder.textContent.trim()
      ? holder : picture;
    mediaRow = document.createElement('div');
    const mediaCell = document.createElement('div');
    mediaCell.append(node);
    mediaRow.append(mediaCell);
    block.prepend(mediaRow);
  }
  if (mediaRow) mediaRow.classList.add('hero-media');

  [...block.children]
    .filter((row) => row !== mediaRow && row.textContent.trim())
    .forEach((row) => row.classList.add('hero-content'));
}

/**
 * Default hero is CSS-only apart from Dynamic Media smart crops; only option classes that
 * change structure are decorated here.
 * @param {Element} block The hero block
 */
export default function decorate(block) {
  decorateSmartCrops(block);
  if (block.classList.contains('panel')) decoratePanel(block);
}
