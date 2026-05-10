// cutzAPP/frontend/src/components/BarberHistory.jsx
import { useState, useEffect } from 'react';
import { api } from '../utils/api';

const BarberHistory = ({ user }) => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMySales();
  }, []);

  const fetchMySales = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await api.get('/sales');   // ← This should work with correct api.js

      // Handle both { success: true, data: [...] } and direct array responses
      const salesData = Array.isArray(res.data) ? res.data : res;
      setSales(salesData);
      console.log('Fetched sales history:', sales);

    } catch (err) {
      console.error('Failed to fetch sales:', err);
      setError(err.message || 'Failed to load sales history');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading sales history...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <h2>My Sales History</h2>
      {sales.length === 0 ? (
        <p>No sales recorded yet.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '16px' }}>
          <thead>
            <tr style={{ background: '#f4f4f4' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Amount (GHS)</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Method</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale._id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>
                  {new Date(sale.createdAt || sale.paid_at).toLocaleDateString()}
                </td>
                <td style={{ padding: '12px' }}>{sale.type || 'N/A'}</td>
                <td style={{ padding: '12px' }}>
                  {sale.amount ? sale.amount.toFixed(2) : '0.00'}
                </td>
                <td style={{ padding: '12px' }}>{sale.method || 'N/A'}</td>
                <td style={{ padding: '12px' }}>{sale.status || 'paid'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default BarberHistory;