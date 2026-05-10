import { useState, useEffect } from 'react';
import { api } from '../utils/api';

const ProductsManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    type: '',
    price: '',
    stock_quantity: '',
    description: '',
    brand: '',
    barcode: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products');
      const data = Array.isArray(res) ? res : (res.data || []);
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.patch(`/products/${editingProduct._id}`, formData);
      } else {
        await api.post('/products', formData);
      }
      setShowForm(false);
      setEditingProduct(null);
      setFormData({ name: '', type: '', price: '', stock_quantity: '', description: '', brand: '', barcode: '' });
      fetchProducts();
    } catch (err) {
      alert(err.message || 'Failed to save product');
    }
  };

  const startEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      type: product.type || '',
      price: product.price || '',
      stock_quantity: product.stock_quantity || '',
      description: product.description || '',
      brand: product.brand || '',
      barcode: product.barcode || ''
    });
    setShowForm(true);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>🛍️ Products Management</h2>
        <button 
          onClick={() => {
            setEditingProduct(null);
            setFormData({ name: '', type: '', price: '', stock_quantity: '', description: '', brand: '', barcode: '' });
            setShowForm(true);
          }}
          className="btn btn-dark"
        >
          + Add New Product
        </button>
      </div>

      {/* Add/Edit Product Modal */}
      {showForm && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingProduct ? 'Edit Product' : 'New Product'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowForm(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Product Name *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={formData.name} 
                      onChange={(e) => setFormData({...formData, name: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Type *</label>
                    <input 
                      type="text" 
                      className="form-control" 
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
                        step="0.01" 
                        className="form-control" 
                        value={formData.price} 
                        onChange={(e) => setFormData({...formData, price: e.target.value})} 
                        required 
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Stock Quantity *</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        value={formData.stock_quantity} 
                        onChange={(e) => setFormData({...formData, stock_quantity: e.target.value})} 
                        required 
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Brand</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={formData.brand} 
                      onChange={(e) => setFormData({...formData, brand: e.target.value})} 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Barcode</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={formData.barcode} 
                      onChange={(e) => setFormData({...formData, barcode: e.target.value})} 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea 
                      className="form-control" 
                      rows="3" 
                      value={formData.description} 
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                    ></textarea>
                  </div>

                  <div className="d-flex gap-2 mt-4">
                    <button type="button" className="btn btn-secondary flex-grow-1" onClick={() => setShowForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-success flex-grow-1">
                      {editingProduct ? 'Update Product' : 'Create Product'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Brand</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-4">No products found</td></tr>
            ) : (
              products.map(p => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>{p.type}</td>
                  <td>GHS {p.price}</td>
                  <td>{p.stock_quantity}</td>
                  <td>{p.brand || '-'}</td>
                  <td>
                    <button onClick={() => startEdit(p)} className="btn btn-sm btn-outline-primary me-2">Edit</button>
                    <button onClick={() => deleteProduct(p._id)} className="btn btn-sm btn-outline-danger">Delete</button>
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

export default ProductsManagement;