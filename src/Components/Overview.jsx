import { useState, useEffect } from 'react';
import { api } from '../utils/api';

const Overview = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    serviceSales: 0,
    productSales: 0,
    totalTransactions: 0,
    dailyBookings: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [dailyRes, bookingsRes] = await Promise.all([
        api.get('/reports/daily'),
        api.get('/bookings')
      ]);

      const dailyData = dailyRes?.data?.data || dailyRes?.data || dailyRes || {};
      const bookingsData = bookingsRes?.data?.data || bookingsRes?.data || [];

      setStats({
        totalSales: dailyData.totalSales || 0,
        serviceSales: dailyData.serviceSales || 0,
        productSales: dailyData.productSales || 0,
        totalTransactions: dailyData.totalTransactions || 0,
        dailyBookings: Array.isArray(bookingsData) ? bookingsData.length : 0
      });
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      
      // Fallback demo data
      setStats({
        totalSales: 2840,
        serviceSales: 2150,
        productSales: 690,
        totalTransactions: 18,
        dailyBookings: 12
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Dashboard Overview</h2>
        <small className="text-muted">
          Today • {new Date().toLocaleDateString('en-GB')}
        </small>
      </div>

      {/* Stats Grid */}
      <div className="row g-4">
        {/* Total Revenue */}
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-1 small">Today's Revenue</p>
                  <h3 className="mb-0 text-success fw-bold">
                    GHS {stats.totalSales.toLocaleString()}
                  </h3>
                </div>
                <i className="bi bi-currency-exchange fs-1 text-success opacity-75"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Service Sales */}
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-1 small">Service Sales</p>
                  <h3 className="mb-0 fw-bold">
                    GHS {stats.serviceSales.toLocaleString()}
                  </h3>
                </div>
                <i className="bi bi-scissors fs-1 text-primary opacity-75"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Product Sales */}
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-1 small">Product Sales</p>
                  <h3 className="mb-0 fw-bold">
                    GHS {stats.productSales.toLocaleString()}
                  </h3>
                </div>
                <i className="bi bi-bag fs-1 text-warning opacity-75"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Bookings */}
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-1 small">Today's Bookings</p>
                  <h3 className="mb-0 fw-bold">{stats.dailyBookings}</h3>
                </div>
                <i className="bi bi-calendar-check fs-1 text-info opacity-75"></i>
              </div>
              <small className="text-muted">
                {stats.totalTransactions} transactions
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-5">
        <h5 className="mb-3">Quick Actions</h5>
        <div className="row g-3">
          <div className="col-6 col-md-4 col-lg-3">
            <button 
              onClick={() => window.location.href = '/admin/bookings'}
              className="btn btn-dark w-100 py-3 d-flex flex-column align-items-center gap-2"
            >
              <i className="bi bi-calendar-plus fs-4"></i>
              <span>New Booking</span>
            </button>
          </div>
          <div className="col-6 col-md-4 col-lg-3">
            <button 
              onClick={() => window.location.href = '/admin/products'}
              className="btn btn-outline-dark w-100 py-3 d-flex flex-column align-items-center gap-2"
            >
              <i className="bi bi-box-seam fs-4"></i>
              <span>Manage Products</span>
            </button>
          </div>
          <div className="col-6 col-md-4 col-lg-3">
            <button 
              onClick={() => window.location.href = '/admin/services'}
              className="btn btn-outline-dark w-100 py-3 d-flex flex-column align-items-center gap-2"
            >
              <i className="bi bi-scissors fs-4"></i>
              <span>Manage Services</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;