import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';

const BarberToday = ({ user, theme = 'dark' }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  
  // Filter
  const [filterType, setFilterType] = useState('all');
  const [customDate, setCustomDate] = useState('');

  // Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [paymentData, setPaymentData] = useState({
    amount: '',
    method: 'cash',
    transaction_id: ''
  });

  useEffect(() => {
    if (user?._id) fetchBookings();
  }, [user?._id, filterType, customDate]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      let url = `/bookings`;
      if (filterType === 'today') {
        const today = new Date().toISOString().split('T')[0];
        url += `&startDate=${today}`;
      } else if (filterType === 'month') {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        url += `&startDate=${start}`;
      } else if (filterType === 'year') {
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
        url += `&startDate=${start}`;
      } else if (filterType === 'custom' && customDate) {
        url += `&startDate=${customDate}`;
      }
      const res = await api.get(url);
      console.log("Fetched Bookings:", res.data);
      const data = res.data?.data || res.data || [];
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const openPaymentModal = (booking) => {
    setSelectedBooking(booking);
    setPaymentData({
      amount: booking.total_amount?.toString() || '',
      method: 'cash',
      transaction_id: `TX-${Date.now()}`
    });
    setShowPaymentModal(true);
  };

  const completeWithPayment = async () => {
    if (!selectedBooking) return;
    try {
      await api.patch(`/bookings/${selectedBooking._id}`, {
        status: 'completed',
        amount: parseFloat(paymentData.amount),
        method: paymentData.method,
        transaction_id: paymentData.transaction_id || `TX-${Date.now()}`
      });
      alert("Booking completed and payment recorded!");
      setShowPaymentModal(false);
      fetchBookings();
    } catch (err) {
      alert("Failed to complete booking");
    }
  };

  const updateStatus = async (bookingId, newStatus) => {
    try {
      await api.patch(`/bookings/${bookingId}`, { status: newStatus });
      fetchBookings();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const sortedBookings = [...bookings].sort((a, b) =>
    new Date(b.start_time) - new Date(a.start_time)
  );

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" role="status"></div>
        <p className={`mt-3 ${theme === 'dark' ? 'text-white' : 'text-dark'}`}>Loading your bookings...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className={`mb-1 ${theme === 'dark' ? 'text-white' : 'text-dark'}`}>
            Hello, {user?.fullname?.split(' ')[0] || 'Barber'}! 👋
          </h2>
          <p className={theme === 'dark' ? 'text-light mb-0' : 'text-muted mb-0'}>All your appointments</p>
        </div>

        {/* Filters & View Toggle */}
        <div className="d-flex gap-2 flex-wrap align-items-center">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="form-select"
            style={{ width: '160px' }}
          >
            <option value="all">All Bookings</option>
            <option value="today">Today</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
            <option value="custom">Custom Date</option>
          </select>

          {filterType === 'custom' && (
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="form-control"
            />
          )}

          <div className="btn-group">
            <button
              onClick={() => setViewMode('list')}
              className={`btn ${viewMode === 'list' ? 'btn-warning text-dark' : 'btn-outline-light'}`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`btn ${viewMode === 'grid' ? 'btn-warning text-dark' : 'btn-outline-light'}`}
            >
              Grid
            </button>
          </div>
        </div>
      </div>

      {/* Bookings Content */}
      {sortedBookings.length === 0 ? (
        <div className="text-center py-5 text-muted">
          No bookings found.
        </div>
      ) : viewMode === 'list' ? (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-dark">

              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sortedBookings.map((booking) => {
                const isExpanded = expandedId === booking._id;
                return (
                  <React.Fragment key={booking._id}>
                    <tr
                      key={booking._id}
                      onClick={() => toggleExpand(booking._id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{booking.customer?.fullname || 'Walk-in'}</td>
                      <td>
                        {booking.services && booking.services.length > 0 
                          ? booking.services.map(s => s.type).join(', ') 
                          : "None"}
                      </td>
                      <td>
                        {new Date(booking.start_time).toLocaleString([], {
                          year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                      <td>
                        <span className={`badge ${booking.status === 'confirmed' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {booking.status || 'pending'}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        {booking.status !== 'completed' && (
                          <button
                            onClick={() => openPaymentModal(booking)}
                            className="btn btn-warning btn-sm"
                          >
                            Complete
                          </button>
                        )}
                      </td>
                    </tr>

                    {/* Expanded Row */}
                    {isExpanded && (
                      <tr>
                        <td colSpan="5" className={theme === 'dark' ? 'bg-dark text-white' : 'bg-light'}>
                          <div className="p-4">
                            <h5>Booking Details</h5>
                            <div className="row">
                              <div className="col-md-6">
                                <p><strong>Customer:</strong> {booking.customer?.fullname || 'Walk-in'}</p>
                                <p><strong>Service:</strong> {booking.service?.type}</p>
                                <p><strong>Amount:</strong> GHS {booking.total_amount || 0}</p>
                              </div>
                              <div className="col-md-6">
                                <p><strong>Start:</strong> {new Date(booking.start_time).toLocaleString()}</p>
                                <p><strong>End:</strong> {new Date(booking.end_time).toLocaleString()}</p>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid View */
        <div className="row g-4">
          {sortedBookings.map(booking => (
            <div key={booking._id} className="col-12 col-md-6 col-lg-4">
              <div className={`card h-100 shadow-sm ${theme === 'dark' ? 'bg-dark border-secondary text-white' : ''}`}>
                <div className="card-body">
                  <h5>{booking.service?.type}</h5>
                  <p className="mb-1">{booking.customer?.fullname || 'Walk-in'}</p>
                  <p className={`small ${theme === 'dark' ? 'text-light' : 'text-muted'}`}>
                    {new Date(booking.start_time).toLocaleString([], {
                      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                  <button
                    onClick={() => openPaymentModal(booking)}
                    className="btn btn-warning w-100 mt-3"
                  >
                    Mark as Completed
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedBooking && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.85)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className={`modal-content ${theme === 'dark' ? 'bg-dark text-white border-secondary' : ''}`}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Complete Booking</h5>
                <button type="button" className={`btn-close ${theme === 'dark' ? 'btn-close-white' : ''}`} onClick={() => setShowPaymentModal(false)}></button>
              </div>
              <div className="modal-body">
                <p><strong>Service:</strong> {selectedBooking.service?.type}</p>

                <div className="mb-3">
                  <label className="form-label">Amount (GHS)</label>
                  <input
                    type="number"
                    step="0.01"
                    className={`form-control ${theme === 'dark' ? 'bg-dark border-secondary text-white' : ''}`}
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Transaction ID</label>
                  <input
                    type="text"
                    className={`form-control ${theme === 'dark' ? 'bg-dark border-secondary text-white' : ''}`}
                    value={paymentData.transaction_id}
                    onChange={(e) => setPaymentData({ ...paymentData, transaction_id: e.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Payment Method</label>
                  <select
                    className={`form-select ${theme === 'dark' ? 'bg-dark border-secondary text-white' : ''}`}
                    value={paymentData.method}
                    onChange={(e) => setPaymentData({ ...paymentData, method: e.target.value })}
                  >
                    <option value="cash">Cash</option>
                    <option value="mobile_money">Mobile Money</option>
                    <option value="card">Card</option>
                  </select>
                </div>
              </div>
              <div className={`modal-footer border-secondary`}>
                <button className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>Cancel</button>
                <button className="btn btn-success" onClick={completeWithPayment}>Confirm & Complete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BarberToday;