import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from '../Components/Sidebar';
import Overview from '../Components/Overview';
import UsersManagement from '../Components/UsersManagement';
import ProductsManagement from '../Components/ProductsManagement';
import ServicesManagement from '../Components/ServicesManagement';
import BookingsManagement from '../Components/BookingsManagement';
import SalesManagement from '../Components/SalesManagement';

const AdminDashboard = ({ user, onLogout, toggleTheme, theme }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/admin', label: 'Overview', icon: '📊' },
    { path: '/admin/users', label: 'Users', icon: '👥' },
    { path: '/admin/products', label: 'Products', icon: '🛍️' },
    { path: '/admin/services', label: 'Services', icon: '✂️' },
    { path: '/admin/bookings', label: 'Bookings', icon: '📅' },
    { path: '/admin/sales', label: 'Sales', icon: '💰' },
  ];

  return (
    <div className="d-flex vh-100 overflow-hidden">
      {/* Sidebar - Fixed on large screens, collapsible on mobile */}
      <div className="d-none d-md-block bg-dark text-white overflow-auto" style={{ width: '260px', flexShrink: 0, maxHeight: '100vh' }}>
        <Sidebar
          menuItems={menuItems}
          user={user}
          onLogout={onLogout}
          currentPath={location.pathname}
          theme={theme}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        {/* Top Navbar (Mobile Menu + Theme Toggle) */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark border-bottom">
          <div className="container-fluid">
            <button
              className="navbar-toggler me-3"
              type="button"
              data-bs-toggle="offcanvas"
              data-bs-target="#sidebarOffcanvas"
              aria-controls="sidebarOffcanvas"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <a className="navbar-brand fw-bold text-orange" href="/admin">
              MudCutz
            </a>

            <div className="d-flex align-items-center gap-3">
              <button
                onClick={toggleTheme}
                className="btn btn-outline-light btn-sm d-flex align-items-center gap-2"
              >
                {theme === 'dark' ? (
                  <>☀️ <span className="d-none d-sm-inline">Light</span></>
                ) : (
                  <>🌙 <span className="d-none d-sm-inline">Dark</span></>
                )}
              </button>
              <span className="text-white d-none d-sm-inline">
                {user?.fullname}
              </span>
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <div className={`flex-grow-1 overflow-auto p-3 p-md-4 ${theme === 'dark' ? 'bg-dark' : 'bg-light'}`} data-bs-theme={theme}>
          <div className="container-fluid">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="users" element={<UsersManagement />} />
              <Route path="products" element={<ProductsManagement />} />
              <Route path="services" element={<ServicesManagement />} />
              <Route path="bookings" element={<BookingsManagement theme={theme} />} />
              <Route path="sales" element={<SalesManagement />} />
            </Routes>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar (Offcanvas) */}
      <div 
        className="offcanvas offcanvas-start bg-dark text-white" 
        tabIndex="-1" 
        id="sidebarOffcanvas"
        style={{ width: '260px' }}
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title text-orange fw-bold">MudCutz</h5>
          <button 
            type="button" 
            className="btn-close btn-close-white" 
            data-bs-dismiss="offcanvas"
          ></button>
        </div>
        <div className="offcanvas-body p-0">
          <Sidebar
            menuItems={menuItems}
            user={user}
            onLogout={onLogout}
            currentPath={location.pathname}
            theme={theme}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;