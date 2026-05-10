import { useState, useEffect } from 'react';
import { api } from '../utils/api';

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    role: 'customer',
    phone: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      const data = Array.isArray(res.data) ? res.data : res || [];
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.patch(`/users/${editingUser._id}`, formData);
      } else {
        await api.post('/users', formData);
      }
      setShowForm(false);
      setEditingUser(null);
      setFormData({ fullname: '', email: '', password: '', role: 'customer', phone: '' });
      fetchUsers();
    } catch (err) {
      alert(err.message || 'Operation failed');
    }
  };

  const startEdit = (user) => {
    setEditingUser(user);
    setFormData({
      fullname: user.fullname || '',
      email: user.email || '',
      password: '',
      role: user.role || 'customer',
      phone: user.phone || ''
    });
    setShowForm(true);
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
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
        <h2>👥 Users Management</h2>
        <button 
          onClick={() => {
            setEditingUser(null);
            setFormData({ fullname: '', email: '', password: '', role: 'customer', phone: '' });
            setShowForm(true);
          }}
          className="btn btn-dark"
        >
          + Add New User
        </button>
      </div>

      {/* Add/Edit User Modal */}
      {showForm && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingUser ? 'Edit User' : 'Create New User'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowForm(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Full Name *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={formData.fullname} 
                      onChange={(e) => setFormData({...formData, fullname: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Email *</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      value={formData.email} 
                      onChange={(e) => setFormData({...formData, email: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Phone (Optional)</label>
                    <input 
                      type="tel" 
                      className="form-control" 
                      value={formData.phone} 
                      onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                    />
                  </div>
                  {!editingUser && (
                    <div className="mb-3">
                      <label className="form-label">Password *</label>
                      <input 
                        type="password" 
                        className="form-control" 
                        value={formData.password} 
                        onChange={(e) => setFormData({...formData, password: e.target.value})} 
                        required 
                      />
                    </div>
                  )}
                  <div className="mb-3">
                    <label className="form-label">Role</label>
                    <select 
                      className="form-select" 
                      value={formData.role} 
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                    >
                      <option value="customer">Customer</option>
                      <option value="employee">Employee / Barber</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div className="d-flex gap-2 mt-4">
                    <button type="button" className="btn btn-secondary flex-grow-1" onClick={() => setShowForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-success flex-grow-1">
                      {editingUser ? 'Update User' : 'Create User'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-dark">
            <tr>
              <th>Full Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan="5" className="text-center py-4">No users found</td></tr>
            ) : (
              users.map((user) => (
                <tr key={user._id}>
                  <td>{user.fullname}</td>
                  <td>{user.email}</td>
                  <td>{user.phone || '-'}</td>
                  <td>
                    <span className={`badge ${user.role === 'admin' ? 'bg-danger' : user.role === 'employee' ? 'bg-primary' : 'bg-success'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => startEdit(user)} className="btn btn-sm btn-outline-primary me-2">Edit</button>
                    <button onClick={() => deleteUser(user._id)} className="btn btn-sm btn-outline-danger">Delete</button>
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

export default UsersManagement;