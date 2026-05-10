import { Routes, Route, useLocation } from 'react-router-dom';
import BarberSidebar from '../Components/BarberSidebar';
import BarberToday from '../Components/BarberToday';
import BarberEntry from '../Components/BarberEntry';
import BarberCalender from '../Components/BarberCalender';

const BarberDashboard = ({ user, onLogout, toggleTheme, theme }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/barber', label: 'Daily Bookings', icon: '📅' },
    { path: '/barber/entry', label: 'Quick Entry', icon: '💰' },
    { path: '/barber/calender', label: 'Calendar', icon: '📆' },
  ];

  return (
    <div className="d-flex vh-100 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="d-none d-md-block bg-dark text-white overflow-auto" style={{ width: '260px', flexShrink: 0, maxHeight: '100vh' }}>
        <BarberSidebar 
          menuItems={menuItems} 
          user={user} 
          onLogout={onLogout} 
          currentPath={location.pathname}
          theme={theme}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        {/* Top Navbar */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark border-bottom">
          <div className="container-fluid">
            {/* Mobile Menu Button */}
            <button 
              className="navbar-toggler me-3" 
              type="button" 
              data-bs-toggle="offcanvas" 
              data-bs-target="#barberOffcanvas"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <a className="navbar-brand d-lg-hidden mx-auto" href="/barber">
              <img
                src="/favicon.svg"
                alt="MudCutz logo"
                style={{ width: '32px', height: '32px' }}
              />
            </a>

            <div className="d-flex align-items-center gap-3">
              <button
                onClick={toggleTheme}
                className="btn btn-outline-light btn-sm d-flex align-items-center gap-2"
              >
                {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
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
              <Route path="/" element={<BarberToday user={user} theme={theme} />} />
              <Route path="entry" element={<BarberEntry user={user} theme={theme} />} />
              <Route path="calender" element={<BarberCalender user={user} theme={theme} />} />
            </Routes>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar (Offcanvas) */}
      <div 
        className="offcanvas offcanvas-start bg-dark text-white" 
        tabIndex="-1" 
        id="barberOffcanvas"
        style={{ width: '260px' }}
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title text-warning fw-bold">MudCutz • Barber</h5>
          <button 
            type="button" 
            className="btn-close btn-close-white" 
            data-bs-dismiss="offcanvas"
          ></button>
        </div>
        <div className="offcanvas-body p-0">
          <BarberSidebar 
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

export default BarberDashboard;