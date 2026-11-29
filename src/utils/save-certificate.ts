import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { CERTIFICATE_SIZE } from '@/utils/certificate';

/** Phone version: makes a PDF and opens the share sheet, where it can be saved or sent. */
export const SAVE_LABEL = 'Download PDF';

/** `size` is the picture's size in pixels. It defaults to the A4 landscape certificate. */
export async function saveCertificate(svg: string, fileName: string, size = CERTIFICATE_SIZE): Promise<void> {
  // A slightly short picture height avoids a blank second page from rounding.
  const html = `<!DOCTYPE html><html><head><style>@page{margin:0}html,body{margin:0;padding:0}svg{display:block;width:100%;height:99vh}</style></head><body>${svg}</body></html>`;
  // The page in points, at 72 per inch: A4 landscape (842 x 595) for a certificate.
  const { uri } = await Print.printToFileAsync({ html, width: Math.round(size.width * 0.75), height: Math.floor(size.height * 0.75) });
  if (!(await Sharing.isAvailableAsync())) throw new Error('This phone cannot share files.');
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: `Save ${fileName}` });
}
