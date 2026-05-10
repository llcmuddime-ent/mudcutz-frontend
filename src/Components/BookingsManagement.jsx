import { React, useState, useEffect } from 'react';
import { api } from '../utils/api';

const BookingsManagement = ({ theme = 'dark' }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState({
    customer: '',
    barber: '',
    services: [],
    start_time: '',
    end_time: '',
    total_amount: ''
  });

  const [customers, setCustomers] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchBookings();
    fetchDropdownData();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings');
      const data = Array.isArray(res.data?.data) ? res.data.data : res.data || [];
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdownData = async () => {
    try {
      const [barbersRes, servicesRes] = await Promise.all([
        api.get('/users/barbers'),
        api.get('/services')
      ]);

      setBarbers(Array.isArray(barbersRes.data) ? barbersRes.data : []);
      setServices(Array.isArray(servicesRes?.data) ? servicesRes.data : []);
    } catch (err) {
      console.error(err);
      // Fallback services
      setServices([
        { _id: 'sample-1', type: 'ADULT HAIRCUT', price: 25, duration: 30 },
        { _id: 'sample-2', type: 'BEARD TRIM', price: 15, duration: 15 },
      ]);
    }
  };

  const toggleExpand = (id) => setExpandedId(expandedId === id ? null : id);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleServiceChange = (e) => {
    const selected = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({ ...prev, services: selected }));
    calculateTotal(selected);
  };

  const calculateTotal = (selectedIds) => {
    const sum = selectedIds.reduce((acc, id) => {
      const service = services.find(s => s._id === id);
      return acc + (service?.price || 0);
    }, 0);
    setTotal(sum);
  };

  const createBooking = async (e) => {
    e.preventDefault();
    if (!formData.barber || formData.services.length === 0 || !formData.start_time || !formData.end_time) {
      alert("Please fill all required fields");
      return;
    }

    try {
      await api.post('/bookings', {
        customer: formData.customer || null,
        barber: formData.barber,
        services: formData.services,
        start_time: formData.start_time,
        end_time: formData.end_time,
        total_amount: parseFloat(formData.total_amount) || total,
        status: 'pending'
      });

      alert('Booking created successfully!');
      setShowNewForm(false);
      setFormData({ customer: '', barber: '', services: [], start_time: '', end_time: '', total_amount: '' });
      fetchBookings();
    } catch (err) {
      alert(err.message || 'Failed to create booking');
    }
  };

  const updateBookingStatus = async (id, newStatus) => {
    try {
      await api.patch(`/bookings/${id}`, { status: newStatus });
      fetchBookings();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const deleteBooking = async (id) => {
    if (!window.confirm("Delete this booking permanently?")) return;
    setDeletingId(id);
    try {
      await api.delete(`/bookings/${id}`);
      setBookings(prev => prev.filter(b => b._id !== id));
      alert("Booking deleted");
    } catch (err) {
      alert("Failed to delete booking");
      fetchBookings();
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className={theme === 'dark' ? 'text-white' : 'text-dark'}>📅 Bookings Management</h2>
          <p className={`${theme === 'dark' ? 'text-light' : 'text-muted'} mb-0`}>Manage all appointments</p>
        </div>
        <button
          onClick={() => setShowNewForm(!showNewForm)}
          className="btn btn-dark"
        >
          {showNewForm ? 'Cancel' : '+ New Booking'}
        </button>
      </div>

      {/* New Booking Form */}
      {showNewForm && (
        <div className={`card mb-4 ${theme === 'dark' ? 'bg-dark border-secondary text-white' : ''}`}>
          <div className="card-body">
            <h4 className="card-title">Create New Booking</h4>
            <form onSubmit={createBooking}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Barber *</label>
                  <select name="barber" value={formData.barber} onChange={handleFormChange} className="form-select" required>
                    <option value="">Select Barber</option>
                    {barbers.map(b => (
                      <option key={b._id} value={b._id}>
                        {b.user?.fullname || b.fullname}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Customer (Optional)</label>
                  <select name="customer" value={formData.customer} onChange={handleFormChange} className="form-select">
                    <option value="">Walk-in</option>
                    {/* Add customers if available */}
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label">Services *</label>
                  <select multiple name="services" value={formData.services} onChange={handleServiceChange} className="form-select" style={{height: "120px"}} required>
                    {services.map(s => (
                      <option key={s._id} value={s._id}>
                        {s.type} - GHS {s.price} ({s.duration} min)
                      </option>
                    ))}
                  </select>
                  <small className="text-muted">Hold Ctrl/Cmd to select multiple</small>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Start Time *</label>
                  <input type="datetime-local" name="start_time" value={formData.start_time} onChange={handleFormChange} className="form-control" required />
                </div>

                <div className="col-md-6">
                  <label className="form-label">End Time *</label>
                  <input type="datetime-local" name="end_time" value={formData.end_time} onChange={handleFormChange} className="form-control" required />
                </div>

                <div className="col-12">
                  <label className="form-label">Total Amount</label>
                  <input type="number" name="total_amount" value={formData.total_amount || total} onChange={handleFormChange} className="form-control" placeholder="Auto-calculated" step="0.01" />
                </div>
              </div>

              <div className="mt-4 d-flex gap-2">
                <button type="button" onClick={() => setShowNewForm(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-success">Create Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bookings Table */}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-dark">
            <tr>
              <th>Customer</th>
              <th>Barber</th>
              <th>Service</th>
              <th>Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-4">No bookings found</td></tr>
            ) : (
              bookings.map(booking => {
                const isExpanded = expandedId === booking._id;
                return (
                  <>
                    <tr key={booking._id} onClick={() => toggleExpand(booking._id)} style={{cursor: 'pointer'}}>
                      <td>{booking.customer?.fullname || 'Walk-in'}</td>
                      <td>{booking.barber?.user?.fullname || booking.barber?.fullname || '-'}</td>
                      <td>{booking.services?.[0]?.type || booking.service?.type || '-'}</td>
                      <td>{new Date(booking.start_time).toLocaleString()}</td>
                      <td>
                        <span className={`badge ${booking.status === 'confirmed' ? 'bg-success' : booking.status === 'pending' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                          {booking.status || 'pending'}
                        </span>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <button onClick={() => deleteBooking(booking._id)} disabled={deletingId === booking._id} className="btn btn-sm btn-outline-danger">
                          {deletingId === booking._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr key={booking._id}>
                        <td colSpan="6" className={theme === 'dark' ? 'bg-dark text-white' : 'bg-light'}>
                          {/* Expanded content */}
                          <div className="p-3">
                            <h6>Booking Details</h6>
                            <p><strong>Total:</strong> GHS {booking.total_amount}</p>
                            {/* Add more details as needed */}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingsManagement;