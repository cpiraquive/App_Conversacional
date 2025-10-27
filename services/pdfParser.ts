
// This uses the pdfjs-dist library loaded from a CDN in index.html
declare const pdfjsLib: any;

export const extractTextFromPDF = async (file: File): Promise<string> => {
  const uri = URL.createObjectURL(file);
  let textContent = '';

  try {
    const pdf = await pdfjsLib.getDocument(uri).promise;
    const numPages = pdf.numPages;

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const text = await page.getTextContent();
      const pageText = text.items.map((item: any) => item.str).join(' ');
      textContent += pageText + '\n\n';
    }
  } catch (error) {
    console.error('Error reading PDF:', error);
    throw new Error('Could not read text from PDF.');
  } finally {
    URL.revokeObjectURL(uri);
  }

  return textContent;
};
