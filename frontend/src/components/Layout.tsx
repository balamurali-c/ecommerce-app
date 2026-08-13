import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { session, profile, signOut } = useAuth();

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="brand">
          Store
        </Link>
        <nav className="nav-links">
          <Link to="/">Products</Link>
          {session ? (
            <>
              <Link to="/profile">Profile</Link>
              {profile?.role === 'admin' && <Link to="/admin">Admin</Link>}
              <button type="button" className="link-button" onClick={() => signOut()}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
