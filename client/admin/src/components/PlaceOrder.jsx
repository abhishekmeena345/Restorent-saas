import { useState, useEffect } from 'react';
import API from '../api';

const PlaceOrder = () => {
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedTable, setSelectedTable] = useState('');
  const [orderItems, setOrderItems] = useState([{ menuItemId: '', quantity: 1, specialInstructions: '' }]);

  // Load data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tableRes, itemRes] = await Promise.all([
        API.get('/tables'),
        API.get('/menu/items')
      ]);
      setTables(tableRes.data.tables.filter(t => t.status === 'empty'));
      setMenuItems(itemRes.data.menuItems);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Add more items
  const addItem = () => {
    setOrderItems([...orderItems, { menuItemId: '', quantity: 1, specialInstructions: '' }]);
  };

  // Remove item
  const removeItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  // Update item
  const updateItem = (index, field, value) => {
    const newItems = [...orderItems];
    newItems[index][field] = value;
    setOrderItems(newItems);
  };

  // Place order
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Filter empty items
    const validItems = orderItems.filter(item => item.menuItemId && item.quantity > 0);
    
    if (validItems.length === 0) {
      alert('Please add at least one item');
      return;
    }

    try {
      await API.post('/orders', {
        tableId: selectedTable,
        items: validItems
      });
      
      alert('Order placed successfully!');
      setSelectedTable('');
      setOrderItems([{ menuItemId: '', quantity: 1, specialInstructions: '' }]);
      fetchData(); // Refresh tables (occupied ho gaya hoga)
    } catch (err) {
      alert(err.response?.data?.message || 'Error placing order');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
      <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>📝 Place New Order</h3>
      
      <form onSubmit={handleSubmit}>
        {/* Table Select */}
        <div className="form-group">
          <label className="form-label">Select Table</label>
          <select
            className="form-input"
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            required
          >
            <option value="">Choose a table</option>
            {tables.map((table) => (
              <option key={table._id} value={table._id}>
                {table.tableNumber} (Capacity: {table.capacity})
              </option>
            ))}
          </select>
          {tables.length === 0 && (
            <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px' }}>
              No empty tables available
            </p>
          )}
        </div>

        {/* Order Items */}
        <div style={{ marginBottom: '16px' }}>
          <label className="form-label">Order Items</label>
          {orderItems.map((item, index) => (
            <div key={index} style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 2fr auto',
              gap: '10px',
              alignItems: 'end',
              marginBottom: '12px',
              padding: '12px',
              background: '#f9fafb',
              borderRadius: '8px'
            }}>
              <div>
                <label style={{ fontSize: '12px', color: '#6b7280' }}>Item</label>
                <select
                  className="form-input"
                  value={item.menuItemId}
                  onChange={(e) => updateItem(index, 'menuItemId', e.target.value)}
                  required
                >
                  <option value="">Select item</option>
                  {menuItems.map((menuItem) => (
                    <option key={menuItem._id} value={menuItem._id}>
                      {menuItem.name} - ₹{menuItem.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#6b7280' }}>Qty</label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#6b7280' }}>Notes</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g., Less spicy"
                  value={item.specialInstructions}
                  onChange={(e) => updateItem(index, 'specialInstructions', e.target.value)}
                />
              </div>

              <button
                type="button"
                onClick={() => removeItem(index)}
                style={{
                  padding: '10px',
                  border: 'none',
                  background: '#fee2e2',
                  color: '#ef4444',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addItem}
            style={{
              padding: '8px 16px',
              border: '1px dashed #d1d5db',
              background: 'white',
              color: '#6b7280',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            + Add Another Item
          </button>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={tables.length === 0}
          style={{ width: 'auto', padding: '12px 32px' }}
        >
          Place Order
        </button>
      </form>
    </div>
  );
};

export default PlaceOrder;