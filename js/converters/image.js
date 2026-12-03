function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This image could not be opened.')); };
    image.src = url;
  });
}

export async function convertImage(id, file) {
  const image = await loadImage(file);
  if (image.naturalWidth * image.naturalHeight > 32_000_000) throw new Error('Images larger than 32 megapixels are not supported.');
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not create an image canvas.');
  context.fillStyle = '#ffffff';
  if (id === 'image-png-jpg' || id === 'image-webp-jpg') context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0);
  const type = id === 'image-jpg-png' ? 'image/png'
    : id === 'image-png-webp' ? 'image/webp'
      : id === 'image-compress' ? 'image/webp'
        : 'image/jpeg';
  const quality = id === 'image-compress' ? 0.72 : 0.9;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  if (!blob) throw new Error('The image could not be converted to this format by your browser.');
  if (blob.type !== type) throw new Error(`Your browser does not support ${type.split('/')[1].toUpperCase()} output.`);
  const extension = blob.type.split('/')[1].replace('jpeg', 'jpg');
  const baseName = file.name.replace(/\.[^.]+$/, '');
  return { blob, fileName: `${baseName}.${extension}`, mimeType: blob.type, width: canvas.width, height: canvas.height };
}
