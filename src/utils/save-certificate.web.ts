import { CERTIFICATE_SIZE } from '@/utils/certificate';

/** Browser version: draws the certificate onto a canvas and downloads it as a PNG picture. */
export const SAVE_LABEL = 'Download PNG';

const FAILED = 'Could not create the picture. Please try again.';
// Twice the size, so it stays sharp when printed.
const SCALE = 2;

/** `size` is the picture's size in pixels. It defaults to the A4 landscape certificate. */
export async function saveCertificate(svg: string, fileName: string, size = CERTIFICATE_SIZE): Promise<void> {
  const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const picture = new window.Image();
    await new Promise<void>((resolve, reject) => {
      picture.onload = () => resolve();
      picture.onerror = () => reject(new Error(FAILED));
      picture.src = source;
    });
    const canvas = document.createElement('canvas');
    canvas.width = size.width * SCALE;
    canvas.height = size.height * SCALE;
    const context = canvas.getContext('2d');
    if (!context) throw new Error(FAILED);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error(FAILED);

    const link = document.createElement('a');
    link.href = URL.createObjectURL(png);
    link.download = `${fileName}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } finally {
    URL.revokeObjectURL(source);
  }
}
