import { useContext } from 'react';
import bagContext from './bagContext';

export default function useBag() {
  return useContext(bagContext);
}
