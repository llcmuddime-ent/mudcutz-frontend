import { Link } from 'react-router-dom';

const Sidebar = ({ menuItems, user, onLogout, currentPath, theme = 'dark' }) => {
  return (
    <div className="h-100 d-flex flex-column bg-dark text-white">
      {/* Logo Header */}
      <div className="p-4 border-bottom border-secondary">
        <div className="d-flex align-items-center gap-3">
          <img
            src="/favicon.svg"
            alt="MudCutz logo"
            style={{ width: '52px', height: '52px', borderRadius: '12px', objectFit: 'contain' }}
          />
          <div>
            <h4 className="mb-0 fw-bold text-warning">MudCutz</h4>
            <small className={theme === 'dark' ? 'bg-dark border-secondary text-white' : ''}>Admin Panel</small>
          </div>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-bottom border-secondary">
        <div className="d-flex align-items-center gap-3">
          <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center fs-4" 
               style={{ width: '50px', height: '50px' }}>
            👤
          </div>
          <div className="flex-grow-1">
            <div className="fw-medium">{user?.fullname || 'Admin'}</div>
            <small className={theme === 'dark' ? 'bg-dark border-secondary text-white' : ''}>{user?.email}</small>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-grow-1 p-3">
        <ul className="nav nav-pills flex-column gap-1">
          {menuItems.map((item) => {
            const isActive = currentPath === item.path || 
                           (currentPath.startsWith(item.path) && item.path !== '/admin');
            return (
              <li className="nav-item" key={item.path}>
                <Link
                  to={item.path}
                  className={`nav-link d-flex align-items-center gap-3 py-3 px-3 rounded-3 text-white ${
                    isActive 
                      ? 'active bg-warning text-dark fw-semibold' 
                      : 'hover-bg-secondary'
                  }`}
                >
                  <span className="fs-5">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 mt-auto border-top border-secondary">
        <button
          onClick={onLogout}
          className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 py-2"
        >
          <i className="bi bi-box-arrow-right"></i>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;