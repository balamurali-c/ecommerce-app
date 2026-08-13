import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { session, profile, signOut } = useAuth();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-wrap">
          <Link to="/" className="brand">
            Messy Market
          </Link>
        </div>

        <nav className="top-nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/">Products</Link>
          <Link to="/profile">Account</Link>
          {profile?.role === 'admin' && <Link to="/admin">Admin</Link>}
        </nav>

        <div className="header-actions">
          {session ? (
            <>
              <div className="profile-chip">
                {profile?.first_name || profile?.email || 'User'}
              </div>
              <button type="button" className="logout-button" onClick={() => signOut()}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="header-link">Login</Link>
              <Link to="/register" className="header-link primary">Register</Link>
            </>
          )}
        </div>
      </header>

      <div className="content-shell">
        <aside className="left-sidebar">
          <div className="sidebar-section">
            <h3>Browse</h3>
            <Link to="/">All Products</Link>
            <Link to="/">New Arrivals</Link>
            <Link to="/">Popular</Link>
            <Link to="/">Seasonal</Link>
          </div>

          <div className="sidebar-section">
            <h3>Account</h3>
            <Link to="/profile">Profile</Link>
            <Link to="/profile">Orders</Link>
            {profile?.role === 'admin' && <Link to="/admin">Management</Link>}
          </div>
        </aside>

        <main className="app-main">
          <Outlet />
        </main>
      </div>

      <footer className="app-footer">
        <p>© 2026, Managed by Messy AB</p>
      </footer>
    </div>
  );
}
