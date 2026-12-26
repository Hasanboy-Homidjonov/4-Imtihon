import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import logoIcon from '../assets/figma/logo-icon.svg';
import dashboardIcon from '../assets/figma/nav-dashboard.svg';
import dashboardActiveIcon from '../assets/figma/nav-dashboard-active.svg';
import postsIcon from '../assets/figma/nav-posts.svg';
import createIcon from '../assets/figma/nav-create.svg';
import createActiveIcon from '../assets/figma/nav-create-active.svg';
import logoutIcon from '../assets/figma/nav-logout.svg';

export default function AdminLayout() {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isDashboardActive = location.pathname === '/admin';
  const isPostsActive =
    location.pathname === '/admin/posts' ||
    (location.pathname.startsWith('/admin/posts/') &&
      location.pathname.endsWith('/edit'));
  const isCreateActive = location.pathname === '/admin/create';

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    logout();
    closeSidebar();
    showToast('Logged out from Admin Panel', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      {/* Mobile Topbar */}
      <header className="admin-mobile-topbar">
        <Link to="/" className="brand-link" onClick={closeSidebar}>
          <span className="brand-icon-wrap">
            <img src={logoIcon} alt="Blogify" />
          </span>
          <span className="brand-text">Blogify</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label="Toggle admin sidebar"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((prev) => !prev)}
        >
          <span className={`hamburger-bar ${sidebarOpen ? 'open-1' : ''}`} />
          <span className={`hamburger-bar ${sidebarOpen ? 'open-2' : ''}`} />
          <span className={`hamburger-bar ${sidebarOpen ? 'open-3' : ''}`} />
        </button>
      </header>

      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'admin-sidebar-open' : ''}`}>
        <div className="admin-sidebar-header">
          <Link to="/" className="brand-link" onClick={closeSidebar}>
            <span className="brand-icon-wrap">
              <img src={logoIcon} alt="Blogify logo" />
            </span>
            <span className="brand-text">Blogify</span>
          </Link>
          <span className="admin-sidebar-subtitle">Admin Panel</span>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Admin navigation">
          <NavLink
            to="/admin"
            end
            onClick={closeSidebar}
            className={`admin-nav-item ${
              isDashboardActive ? 'admin-nav-item-active' : ''
            }`}
          >
            <img
              src={isDashboardActive ? dashboardActiveIcon : dashboardIcon}
              alt=""
            />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/posts"
            onClick={closeSidebar}
            className={`admin-nav-item ${
              isPostsActive ? 'admin-nav-item-active' : ''
            }`}
          >
            <img
              src={postsIcon}
              alt=""
              className={isPostsActive ? 'icon-tint-primary' : ''}
            />
            <span>Posts</span>
          </NavLink>

          <NavLink
            to="/admin/create"
            onClick={closeSidebar}
            className={`admin-nav-item ${
              isCreateActive ? 'admin-nav-item-active' : ''
            }`}
          >
            <img
              src={isCreateActive ? createActiveIcon : createIcon}
              alt=""
            />
            <span>Create Post</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <Link
            to="/posts"
            onClick={closeSidebar}
            className="admin-view-site-link"
          >
            ← View Public Blog
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-logout-btn"
          >
            <img src={logoutIcon} alt="" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
