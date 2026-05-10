import { useState, useEffect } from 'react';
import { api } from '../utils/api';

const ServicesManagement = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [formData, setFormData] = useState({
    type: '',
    price: '',
    base_price: '',
    duration: '',
    is_active: true,
    barber: ''
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/services');
      const data = Array.isArray(res) ? res : (res.data || []);
      setServices(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingService) {
        await api.patch(`/services/${editingService._id}`, formData);
      } else {
        await api.post('/services', formData);
      }
      setShowForm(false);
      setEditingService(null);
      setFormData({ type: '', price: '', base_price: '', duration: '', is_active: true, barber: '' });
      fetchServices();
    } catch (err) {
      alert(err.message || 'Operation failed');
    }
  };

  const startEdit = (service) => {
    setEditingService(service);
    setFormData({
      type: service.type || '',
      price: service.price || '',
      base_price: service.base_price || '',
      duration: service.duration || '',
      is_active: service.is_active !== undefined ? service.is_active : true,
      barber: service.barber || ''
    });
    setShowForm(true);
  };

  const deleteService = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await api.delete(`/services/${id}`);
      fetchServices();
    } catch (err) {
      alert('Delete failed');
    }
  };

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>✂️ Services Management</h2>
        <button 
          onClick={() => {
            setEditingService(null);
            setFormData({ type: '', price: '', base_price: '', duration: '', is_active: true, barber: '' });
            setShowForm(true);
          }}
          className="btn btn-dark"
        >
          + Add New Service
        </button>
      </div>

      {/* Add/Edit Service Modal */}
      {showForm && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingService ? 'Edit Service' : 'New Service'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowForm(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Service Type *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. Adult Haircut, Braids" 
                      value={formData.type} 
                      onChange={(e) => setFormData({...formData, type: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Price (GHS) *</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        value={formData.price} 
                        onChange={(e) => setFormData({...formData, price: e.target.value})} 
                        required 
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Base Price</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        value={formData.base_price} 
                        onChange={(e) => setFormData({...formData, base_price: e.target.value})} 
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Duration (minutes) *</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={formData.duration} 
                      onChange={(e) => setFormData({...formData, duration: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Barber ID (Optional)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={formData.barber} 
                      onChange={(e) => setFormData({...formData, barber: e.target.value})} 
                    />
                  </div>
                  <div className="form-check mb-3">
                    <input 
                      type="checkbox" 
                      className="form-check-input" 
                      checked={formData.is_active} 
                      onChange={(e) => setFormData({...formData, is_active: e.target.checked})} 
                    />
                    <label className="form-check-label">Active Service</label>
                  </div>

                  <div className="d-flex gap-2 mt-4">
                    <button type="button" className="btn btn-secondary flex-grow-1" onClick={() => setShowForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-success flex-grow-1">
                      {editingService ? 'Update Service' : 'Create Service'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Services Table */}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-dark">
            <tr>
              <th>Type</th>
              <th>Price</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.length === 0 ? (
              <tr><td colSpan="5" className="text-center py-4">No services found</td></tr>
            ) : (
              services.map(s => (
                <tr key={s._id}>
                  <td>{s.type}</td>
                  <td>GHS {s.price}</td>
                  <td>{s.duration} min</td>
                  <td>
                    <span className={`badge ${s.is_active ? 'bg-success' : 'bg-secondary'}`}>
                      {s.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => startEdit(s)} className="btn btn-sm btn-outline-primary me-2">Edit</button>
                    <button onClick={() => deleteService(s._id)} className="btn btn-sm btn-outline-danger">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ServicesManagement;