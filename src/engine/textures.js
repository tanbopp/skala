import * as THREE from 'three';

/**
 * Membuat tekstur siluet orang 2D dari SVG resolusi tinggi (288x808)
 * agar tepi stroke terlihat tajam dan dapat diwarnai ulang di shader.
 */
export function createPersonTexture(onReady) {
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 62 166" width="288" height="808">
      <g fill="#ffffff" stroke="#000000" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round">
        <!-- Kepala bulat terpisah di atas -->
        <circle cx="27" cy="14" r="12.5" />
        <!-- Badan, bahu membulat, dua lengan lurus di samping, dan dua kaki lurus dengan celah tengah -->
        <path d="
          M 14 32
          C 7 32, 4 36, 4 43
          L 4 86
          A 4.2 4.2 0 0 0 12.4 86
          L 12.4 51
          L 15.2 51
          L 15.2 152
          A 5.2 5.2 0 0 0 25.6 152
          L 25.6 96
          L 28.4 96
          L 28.4 152
          A 5.2 5.2 0 0 0 38.8 152
          L 38.8 51
          L 41.6 51
          L 41.6 86
          A 4.2 4.2 0 0 0 50 86
          L 50 43
          C 50 36, 47 32, 40 32
          Z
        " />
      </g>
    </svg>
  `;

  const canvas = document.createElement('canvas');
  canvas.width = 288;
  canvas.height = 808;
  const ctx = canvas.getContext('2d');

  const img = new Image();
  const texture = new THREE.CanvasTexture(canvas);
  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    texture.needsUpdate = true;
    if (typeof onReady === 'function') onReady();
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
  return texture;
}
