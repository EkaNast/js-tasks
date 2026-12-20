const images = document.querySelectorAll(".product-card__image");

images.forEach((image) => {
  const closestImage = image.closest(".product-card__image-wrapper");

  const textFallback = closestImage.querySelector(
    ".product-card__image-fallback",
  );

  image.addEventListener("error", () => {
    image.hidden = true;
    textFallback.hidden = false;
  });

  if (image.complete === true && image.naturalWidth === 0) {
    image.hidden = true;
    textFallback.hidden = false;
  }
});
