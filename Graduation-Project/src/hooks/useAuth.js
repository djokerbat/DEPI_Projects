import { useContext } from 'react';
import { UserContext } from '../Context/UserContext';

export default function useAuth() {
  return useContext(UserContext);
}
