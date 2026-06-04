import { useState, useEffect } from 'react';
import API from '../api';

const MenuManager = () => {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [catName, setCatName] = useState('');
  const [itemData, setItemData] = useState({
    category: '',
    name: '',
    description: '',
    price: '',
    type: 'veg'
  });

  // Load data on mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [catRes, itemRes] = await Promise.all([
        API.get('/menu/categories'),
        API.get('/menu/items')
      ]);
      setCategories(catRes.data.categories);
      setMenuItems(itemRes.data.menuItems);
    } catch (err) {
      console.error('Error fetching menu:', err);
    } finally {
      setLoading(false);
    }
  };

  // Add Category
  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await API.post('/menu/categories', { name: catName });
      setCatName('');
      fetchData();
      alert('Category added!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  // Add Menu Item
  const addItem = async (e) => {
    e.preventDefault();
    try {
      await API.post('/menu/items', {
        ...itemData,
        price: Number(itemData.price)
      });
      setItemData({ category: '', name: '', description: '', price: '', type: 'veg' });
      fetchData();
      alert('Menu item added!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  if (loading) return <div>Loading menu...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Menu Management</h2>

      {/* Add Category Section */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '12px', fontSize: '18px' }}>Add Category</h3>
        <form onSubmit={addCategory} style={{ display: 'flex', gap: '10px' }}>
          <input
            className="form-input"
            style={{ flex: 1 }}
            type="text"
            placeholder="Category name (e.g., Starters)"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '12px 24px' }}>
            Add Category
          </button>
        </form>
      </div>

      {/* Add Menu Item Section */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '12px', fontSize: '18px' }}>Add Menu Item</h3>
        <form onSubmit={addItem}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <select
              className="form-input"
              value={itemData.category}
              onChange={(e) => setItemData({ ...itemData, category: e.target.value })}
              required
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>

            <input
              className="form-input"
              type="text"
              placeholder="Item name (e.g., Paneer Tikka)"
              value={itemData.name}
              onChange={(e) => setItemData({ ...itemData, name: e.target.value })}
              required
            />

            <input
              className="form-input"
              type="text"
              placeholder="Description"
              value={itemData.description}
              onChange={(e) => setItemData({ ...itemData, description: e.target.value })}
            />

            <input
              className="form-input"
              type="number"
              placeholder="Price (₹)"
              value={itemData.price}
              onChange={(e) => setItemData({ ...itemData, price: e.target.value })}
              required
            />

            <select
              className="form-input"
              value={itemData.type}
              onChange={(e) => setItemData({ ...itemData, type: e.target.value })}
            >
              <option value="veg">Veg</option>
              <option value="non-veg">Non-Veg</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '12px 24px' }}>
            Add Item
          </button>
        </form>
      </div>

      {/* Menu Items List */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '12px' }}>
        <h3 style={{ marginBottom: '12px', fontSize: '18px' }}>Your Menu</h3>
        {menuItems.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No items yet. Add your first dish!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {menuItems.map((item) => (
              <div key={item._id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '15px',
                border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}>
                <div>
                  <strong>{item.name}</strong>
                  <span style={{ marginLeft: '10px', color: '#6b7280', fontSize: '14px' }}>
                    ({item.category?.name})
                  </span>
                  <p style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
                    {item.description}
                  </p>
                </div>
                <div style={{ fontWeight: '700', color: '#f97316' }}>
                  ₹{item.price}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuManager;