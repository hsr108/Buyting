// People often copy the address of a web page instead of the picture, so load it once before adding it.
export default function opensAsPicture(url) {
  return new Promise((resolve) => {
    const picture = new Image();
    picture.onload = () => resolve(true);
    picture.onerror = () => resolve(false);
    picture.src = url;
  });
}
