import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import DataProvider from './Context/DataContext';
import UserProvider from './Context/UserContext';
import router from './routes/router';

export default function App() {
  return (
    <UserProvider>
      <DataProvider>
        <RouterProvider router={router} />
        <Toaster position="top-center" toastOptions={{ duration: 3500 }} />
      </DataProvider>
    </UserProvider>
  );
}
