
import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';

import Layout from '../components/layout/Layout';
import Login from '../pages/public/Login';
import Landing from '../pages/public/Landing';
import NotFound from '../pages/public/NotFound';
import Register from '../pages/public/Register';
import RouteError from '../pages/public/RouteError';

import AdminRoutes from './AdminRoutes';
import GuestRoutes from './GuestRoutes';
import ProtectedRoutes from './ProtectedRoutes';
import ReceptionistRoutes from './ReceptionistRoutes';

// Pages are loaded on demand to keep the first download small.
const lazyElement = (load) => {
  const Component = lazy(load);
  return <Component />;
};

const page = (path, load) => ({
  path,
  element: lazyElement(load),
});

const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Layout />,
      errorElement: <RouteError />,
      children: [
        { index: true, element: <Landing /> },

        {
          element: <GuestRoutes />,
          children: [
            { path: 'login', element: <Login /> },
            { path: 'register', element: <Register /> },
            {
              path: 'join-clinic',
              element: lazyElement(() =>
                import('../pages/public/JoinClinic')
              ),
            },
          ],
        },

        {
          element: <ProtectedRoutes />,
          children: [
            page('dashboard', () =>
              import('../pages/patient/Dashboard')
            ),
            page('clinics', () =>
              import('../pages/patient/Clinics')
            ),
            page('doctors', () =>
              import('../pages/patient/Doctors')
            ),
            page('doctors/:id', () =>
              import('../pages/patient/DoctorDetails')
            ),
            page('book-appointment', () =>
              import('../pages/patient/BookAppointment')
            ),
            page('my-appointments', () =>
              import('../pages/patient/MyAppointments')
            ),
            page('my-queue', () =>
              import('../pages/patient/MyQueue')
            ),
            page('history', () =>
              import('../pages/patient/History')
            ),
            page('notifications', () =>
              import('../pages/patient/Notifications')
            ),
            page('profile', () =>
              import('../pages/patient/Profile')
            ),
          ],
        },

        {
          path: 'admin',
          element: <AdminRoutes />,
          children: [
            {
              index: true,
              element: lazyElement(() =>
                import('../pages/admin/AdminDashboard')
              ),
            },
            page('appointments', () =>
              import('../pages/admin/AdminAppointments')
            ),
            page('clinics', () =>
              import('../pages/admin/AdminClinics')
            ),
            page('queue', () =>
              import('../pages/admin/AdminQueue')
            ),
            page('doctors', () =>
              import('../pages/admin/AdminDoctors')
            ),
            page('patients', () =>
              import('../pages/admin/AdminPatients')
            ),
            page('calendar', () =>
              import('../pages/admin/AdminCalendar')
            ),
            page('join-requests', () =>
              import('../pages/admin/JoinRequests')
            ),
            page('receptionists', () =>
              import('../pages/admin/Receptionists')
            ),
          ],
        },

        {
          path: 'reception',
          element: <ReceptionistRoutes />,
          children: [
            {
              index: true,
              element: lazyElement(() =>
                import('../pages/reception/ReceptionDashboard')
              ),
            },
            page('appointments', () =>
              import('../pages/reception/ReceptionAppointments')
            ),
            page('queue', () =>
              import('../pages/reception/ReceptionQueue')
            ),
          ],
        },

        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  }
);

export default router;

