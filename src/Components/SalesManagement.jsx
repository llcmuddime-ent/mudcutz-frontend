import { useState, useEffect } from 'react';
import { api } from '../utils/api';

const SalesManagement = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchSales();
  }, [filterType, startDate, endDate]);

  const fetchSales = async () => {
    setLoading(true);
    try {
      let url = '/sales';
      const params = new URLSearchParams();
      if (filterType !== 'all') params.append('type', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      if (params.toString()) url += `?${params.toString()}`;

      const res = await api.get(url);
      const data = res?.data?.data || res?.data || [];
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch sales:', err);
      // Demo data for development
      setSales([
        { _id: 1, type: 'SERVICE', amount: 45, method: 'cash', createdAt: '2026-04-27T09:15', barber: { fullname: 'Mike' }, booking: { customer: { fullname: 'John Doe' } } },
        { _id: 2, type: 'PRODUCT', amount: 25, method: 'card', createdAt: '2026-04-27T10:30', barber: { fullname: 'Mike' } },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const totalSales = sales.reduce((sum, sale) => sum + (sale.amount || 0), 0);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2>💰 Sales Management</h2>
          <p className="text-muted mb-0">View and manage all transactions</p>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <select 
            className="form-select" 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            style={{ width: '180px' }}
          >
            <option value="all">All Sales</option>
            <option value="SERVICE">Service Sales</option>
            <option value="PRODUCT">Product Sales</option>
          </select>

          <input 
            type="date" 
            className="form-control" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)} 
          />
          <input 
            type="date" 
            className="form-control" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)} 
          />

          <button 
            onClick={() => { setStartDate(''); setEndDate(''); setFilterType('all'); }}
            className="btn btn-outline-secondary"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Summary Card */}
      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <div className="row text-center">
            <div className="col-md-6 col-lg-4">
              <h4 className="text-success mb-1">GHS {totalSales.toFixed(2)}</h4>
              <small className="text-muted">Total Sales</small>
            </div>
            <div className="col-md-6 col-lg-4">
              <h4 className="mb-1">{sales.length}</h4>
              <small className="text-muted">Total Transactions</small>
            </div>
            <div className="col-md-6 col-lg-4">
              <h4 className="text-primary mb-1">
                {sales.filter(s => s.type === 'SERVICE').length}
              </h4>
              <small className="text-muted">Service Sales</small>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-warning" role="status"></div>
          <p className="mt-3">Loading sales data...</p>
        </div>
      ) : sales.length === 0 ? (
        <div className="text-center py-5 text-muted">
          No sales recorded yet.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Customer / Product</th>
                <th>Barber</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Transaction ID</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale._id}>
                  <td>{new Date(sale.createdAt || sale.paid_at).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${sale.type === 'SERVICE' ? 'bg-primary' : 'bg-warning text-dark'}`}>
                      {sale.type}
                    </span>
                  </td>
                  <td>
                    {sale.type === 'SERVICE' 
                      ? (sale.booking?.customer?.fullname || 'Walk-in') 
                      : (sale.product?.name || 'Product Sale')}
                  </td>
                  <td>{sale.barber?.fullname || sale.barber?.user?.fullname || '-'}</td>
                  <td className="fw-bold">GHS {sale.amount?.toFixed(2)}</td>
                  <td>{sale.method}</td>
                  <td className="font-monospace small">{sale.transaction_id || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SalesManagement;