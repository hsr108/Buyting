import { useState } from 'react';

const MAX_IMAGES = 5;

// Old pictures are removed by their position. New ones are kept as files until saving.
export default function useProductImages(saved = []) {
  const [removed, setRemoved] = useState([]);
  const [added, setAdded] = useState([]);
  const free = MAX_IMAGES - (saved.length - removed.length) - added.length;

  const add = ({ target }) => {
    const files = Array.from(target.files).slice(0, free);
    setAdded([...added, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    target.value = '';
  };

  const drop = (image) => {
    URL.revokeObjectURL(image.url);
    setAdded(added.filter((item) => item !== image));
  };

  const pictures = [
    ...saved
      .map(({ url }, index) => ({ url, remove: () => setRemoved([...removed, index]), index }))
      .filter(({ index }) => !removed.includes(index)),
    ...added.map((image) => ({ url: image.url, remove: () => drop(image) })),
  ];

  return { pictures, added, removed, free, add };
}
