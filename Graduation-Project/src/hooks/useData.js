import { useContext } from 'react';
import { DataContext } from '../Context/DataContext';

export default function useData() {
  return useContext(DataContext);
}
