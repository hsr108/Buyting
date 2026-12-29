import { useState } from 'react';
import opensAsPicture from '../utils/opensAsPicture';

const MAX_IMAGES = 5;

// Old pictures are removed by their position. New ones wait here until saving, files first, like the API saves them.
export default function useProductImages(saved = []) {
  const [removed, setRemoved] = useState([]);
  const [added, setAdded] = useState([]);
  const [error, setError] = useState('');
  const free = MAX_IMAGES - (saved.length - removed.length) - added.length;

  const add = ({ target }) => {
    const files = Array.from(target.files).slice(0, free);
    const chosen = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setAdded([...added.filter(({ file }) => file), ...chosen, ...added.filter(({ file }) => !file)]);
    target.value = '';
  };

  const addUrl = async (url) => {
    setError('');
    if (!/^https:\/\//i.test(url)) return setError('The address must start with https://');
    if (!(await opensAsPicture(url))) return setError('No picture opens at this address. Right-click the picture and choose “Copy image address”.');
    return setAdded((current) => (current.some((image) => image.url === url) ? current : [...current, { url }]));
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

  return { pictures, added, removed, free, error, add, addUrl };
}
