import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Loading from '../common/Loading';
import Footer from './Footer';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import styles from './Layout.module.css';

const PUBLIC_PATHS = ['/', '/login', '/register'];

export default function Layout() {
  const { user } = useAuth();
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const appArea = Boolean(user) && !PUBLIC_PATHS.includes(pathname);

  useEffect(() => setMenuOpen(false), [pathname]);

  // Scroll to the section for "/#id" links, otherwise to the top of the new page.
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  const page = (
    <Suspense fallback={<Loading />}>
      <Outlet />
    </Suspense>
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar appArea={appArea} menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((v) => !v)} />
      {appArea ? (
        <div className="d-flex flex-grow-1">
          <Sidebar role={user.role} open={menuOpen} onClose={() => setMenuOpen(false)} />
          <div className={styles.content}>
            <main className={styles.main}>{page}</main>
            <Footer compact />
          </div>
        </div>
      ) : (
        <>
          <main className="flex-grow-1">{page}</main>
          <Footer />
        </>
      )}
    </div>
  );
}
