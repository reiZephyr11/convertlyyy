import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('The image file could not be read.'));
    reader.readAsDataURL(file);
  });
}

export async function convertDocument(id, file) {
  if (id === 'pdf-jpg') {
    const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
    GlobalWorkerOptions.workerSrc = workerUrl;
    const pdf = await getDocument({ data: await file.arrayBuffer() }).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1.8 });
    if (viewport.width * viewport.height > 32_000_000) throw new Error('This PDF page is too large to render safely in the browser.');
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not create a page canvas.');
    await page.render({ canvasContext: context, viewport }).promise;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (!blob) throw new Error('The PDF page could not be rendered.');
    return { blob, fileName: `${file.name.replace(/\.pdf$/i, '')}-page-1.jpg`, mimeType: 'image/jpeg', note: `Page 1 of ${pdf.numPages} exported.` };
  }
  if (id === 'jpg-pdf') {
    const { jsPDF } = await import('jspdf');
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error('This image could not be opened.'));
        image.src = objectUrl;
      });
      if (image.width * image.height > 32_000_000) throw new Error('Images larger than 32 megapixels are not supported.');
      const pdf = new jsPDF({ orientation: image.width >= image.height ? 'landscape' : 'portrait', unit: 'px', format: [image.width, image.height] });
      pdf.addImage(await readAsDataUrl(file), 'JPEG', 0, 0, image.width, image.height);
      return { blob: pdf.output('blob'), fileName: `${file.name.replace(/\.[^.]+$/, '')}.pdf`, mimeType: 'application/pdf' };
    } finally { URL.revokeObjectURL(objectUrl); }
  }
  throw new Error('This document conversion is not available in the browser build.');
}
