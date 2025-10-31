// downloadImage.js

function generateRandomName() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let randomName = '';
  for (let i = 0; i < 10; i++) {
    randomName += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return randomName;
}

export function setupDownloadButton(downloadBtn, canvas) {
  downloadBtn.addEventListener('click', () => {
    domtoimage.toBlob(canvas)
      .then((blob) => {
        const link = document.createElement('a');
        const randomName = generateRandomName();
        link.href = URL.createObjectURL(blob);
        link.download = `socialFilter-${randomName}.png`;
        link.click();
        URL.revokeObjectURL(link.href);
      })
      .catch((error) => {
        console.error('Error generating image:', error);
      });
  });
}
