import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

const BarberEntry = ({ user, theme = 'dark' }) => {
  const navigate = useNavigate();
  
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [barberId, setBarberId] = useState('');
  
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [total, setTotal] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchServices();
    fetchProducts();
    fetchCustomers();
    fetchBarbers();
  }, []);

  useEffect(() => {
    calculateTotal();
  }, [selectedServices, selectedProducts]);

  const fetchServices = async () => {
    try {
      const res = await api.get('/services');
      setServices(Array.isArray(res) ? res : res.data?.data || res.data || []);
    } catch (err) {
      console.error("Failed to fetch services:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(Array.isArray(res) ? res : res.data?.data || res.data || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/users');
      const allUsers = res.data?.data || res.data || [];
      setCustomers(allUsers.filter(u => u.role === 'customer' || !u.role));
    } catch (err) {
      console.error("Failed to fetch customers:", err);
    }
  };

  const fetchBarbers = async () => {
    try {
      const res = await api.get('/users/barbers');
      const barberList = Array.isArray(res) ? res : res.data || res.data?.data || [];
      const currentBarber = barberList.find(b => 
        b.user && String(b.user._id) === String(user._id)
      );
      if (currentBarber) {
        setBarberId(String(currentBarber._id));
      }
    } catch (err) {
      console.error("Failed to fetch barber:", err);
    }
  };

  const toggleService = (service) => {
    setSelectedServices(prev =>
      prev.some(s => s._id === service._id)
        ? prev.filter(s => s._id !== service._id)
        : [...prev, service]
    );
  };

  const addProduct = (product) => {
    setSelectedProducts(prev => {
      const existing = prev.find(p => p._id === product._id);
      if (existing) {
        return prev.map(p =>
          p._id === product._id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeProduct = (productId) => {
    setSelectedProducts(prev => prev.filter(p => p._id !== productId));
  };

  const calculateTotal = () => {
    const serviceTotal = selectedServices.reduce((sum, s) => sum + (s.price || 0), 0);
    const productTotal = selectedProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0);
    setTotal(serviceTotal + productTotal);
  };

  const createBookingAndSales = async () => {
    if (selectedServices.length === 0) {
      alert("Please select at least one service");
      return;
    }
    if (!startTime) {
      alert("Please select a start time");
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post('/bookings', {
        customer: selectedCustomerId || null,
        barber: barberId,
        services: selectedServices.map(s => s._id),
        start_time: startTime,
        end_time: endTime || startTime,
        total_amount: total,
        status: 'confirmed'
      });

      // Record Product Sales
      for (const prod of selectedProducts) {
        await api.post('/sales/product', {
          productId: prod._id,
          amount: prod.price * prod.quantity,
          quantity: prod.quantity,
          method: 'cash',
          transaction_id: `TX-P-${Date.now()}`
        });
      }

      alert('Booking and sales recorded successfully!');
      // Reset form
      setSelectedServices([]);
      setSelectedProducts([]);
      setSelectedCustomerId('');
      setStartTime('');
      setEndTime('');
      navigate('/barber');
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to create booking");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <h2 className={`mb-2 ${theme === 'dark' ? 'text-white' : 'text-dark'}`}>New Entry</h2>
      <p className={`${theme === 'dark' ? 'text-light' : 'text-muted'} mb-4`}>Create booking + record sales</p>

      <div className="row g-4">
        {/* Left Column - Services & Booking Info */}
        <div className="col-lg-7">
          {/* Services Section */}
          <div className="mb-5">
            <h5 className={`mb-3 fw-bold ${theme === 'dark' ? 'text-white' : 'text-dark'}`}>✂️ Select Services</h5>
            <div className="row g-3">
              {services.map(service => (
                <div 
                  key={service._id}
                  onClick={() => toggleService(service)}
                  className={`col-6 col-md-4`}
                >
                  <div className={`p-4 rounded-3 text-center cursor-pointer transition ${
                    selectedServices.some(s => s._id === service._id) 
                      ? `${theme === 'dark' ? 'bg-warning text-dark border-2 border-warning' : 'bg-warning text-white border-2 border-warning'}` 
                      : `${theme === 'dark' ? 'bg-dark border border-secondary hover-border-warning' : 'bg-light border border-secondary hover-border-warning'}`
                  }`} style={{ cursor: 'pointer', minHeight: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', transition: 'all 0.3s ease' }}>
                    <strong className="d-block mb-2 fs-7" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%', fontSize: '0.875rem' }}>{service.type}</strong>
                    <div className={`fw-bold mb-2 ${selectedServices.some(s => s._id === service._id) ? 'text-dark' : 'text-warning'}`} style={{ fontSize: '0.95rem' }}>GHS {service.price}</div>
                    <small className={selectedServices.some(s => s._id === service._id) ? 'text-dark-50' : theme === 'dark' ? 'text-muted' : 'text-secondary'} style={{ fontSize: '0.75rem' }}>{service.duration} min</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Booking Details Section */}
          <div className={`p-4 rounded-3 ${theme === 'dark' ? 'bg-dark border border-secondary' : 'bg-light border border-secondary'}`}>
            <h5 className={`mb-4 fw-bold ${theme === 'dark' ? 'text-white' : 'text-dark'}`}>📋 Booking Details</h5>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label fw-500">Customer (Optional)</label>
                <select 
                  className={`form-select ${theme === 'dark' ? 'bg-dark text-white border-secondary' : ''}`}
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                >
                  <option value="">Walk-in Customer</option>
                  {customers.map(c => (
                    <option key={c._id} value={c._id}>{c.fullname}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-500">Start Time</label>
                <input
                  type="datetime-local"
                  className={`form-control ${theme === 'dark' ? 'bg-dark text-white border-secondary' : ''}`}
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-500">End Time</label>
                <input
                  type="datetime-local"
                  className={`form-control ${theme === 'dark' ? 'bg-dark text-white border-secondary' : ''}`}
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Products & Summary */}
        <div className="col-lg-5">
          {/* Products Section */}
          <div className="mb-5">
            <h5 className={`mb-3 fw-bold ${theme === 'dark' ? 'text-white' : 'text-dark'}`}>🛍️ Quick Product Sale</h5>
            <div className="row g-3">
              {products.map(product => (
                <div 
                  key={product._id}
                  onClick={() => addProduct(product)}
                  className="col-6 col-md-4 col-lg-6"
                >
                  <div className={`p-3 rounded-3 text-center cursor-pointer transition ${
                    theme === 'dark' 
                      ? 'bg-dark border border-secondary hover-border-warning' 
                      : 'bg-light border border-secondary hover-border-warning'
                  }`} style={{ cursor: 'pointer', minHeight: '110px', display: 'flex', flexDirection: 'column', justifyContent: 'center', transition: 'all 0.3s ease' }}>
                    <strong className="d-block mb-2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%', fontSize: '0.875rem' }}>{product.name}</strong>
                    <div className="text-warning fw-bold" style={{ fontSize: '0.95rem' }}>GHS {product.price}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Products */}
          {selectedProducts.length > 0 && (
            <div className={`p-4 rounded-3 mb-4 ${theme === 'dark' ? 'bg-dark border border-secondary' : 'bg-light border border-secondary'}`}>
              <h5 className={`mb-3 fw-bold ${theme === 'dark' ? 'text-white' : 'text-dark'}`}>✅ Selected Products ({selectedProducts.length})</h5>
              <div className="d-flex flex-column gap-2 max-height-300" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {selectedProducts.map(item => (
                  <div key={item._id} className={`d-flex justify-content-between align-items-center p-3 rounded-2 ${theme === 'dark' ? 'bg-secondary' : 'bg-light-2'}`}>
                    <div className="flex-grow-1">
                      <span className="fw-500">{item.name}</span>
                      <br/>
                      <small className={theme === 'dark' ? 'text-light' : 'text-muted'}>× {item.quantity}</small>
                    </div>
                    <div className="text-end me-3">
                      <span className="text-warning fw-bold">GHS {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <button onClick={() => removeProduct(item._id)} className="btn btn-sm btn-outline-danger">×</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Total & Submit */}
          <div className="position-sticky" style={{ bottom: '0', zIndex: '10' }}>
            <div className={`p-4 rounded-3 ${theme === 'dark' ? 'bg-dark border-2 border-warning' : 'bg-warning bg-opacity-10 border-2 border-warning'}`}>
              <h4 className="text-warning mb-3 text-center fw-bold">GHS {total.toFixed(2)}</h4>
              <button
                onClick={createBookingAndSales}
                disabled={isSubmitting || selectedServices.length === 0}
                className="btn btn-warning btn-lg w-100 fw-bold"
                style={{ opacity: isSubmitting || selectedServices.length === 0 ? 0.6 : 1 }}
              >
                {isSubmitting ? '⏳ Creating...' : '✓ Create Booking & Sales'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BarberEntry;