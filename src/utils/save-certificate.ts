import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** Phone version: makes a PDF and opens the share sheet, where it can be saved or sent. */
export const SAVE_LABEL = 'Download PDF';

export async function saveCertificate(svg: string, fileName: string): Promise<void> {
  // A slightly short picture height avoids a blank second page from rounding.
  const html = `<!DOCTYPE html><html><head><style>@page{margin:0}html,body{margin:0;padding:0}svg{display:block;width:100%;height:99vh}</style></head><body>${svg}</body></html>`;
  // A4 landscape at 72 pixels per inch.
  const { uri } = await Print.printToFileAsync({ html, width: 842, height: 595 });
  if (!(await Sharing.isAvailableAsync())) throw new Error('This phone cannot share files.');
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: `Save ${fileName}` });
}
