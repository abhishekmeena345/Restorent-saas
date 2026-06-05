import { useState, useEffect } from 'react';
import API from '../api';

const MenuManager = () => {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('items'); // 'items' | 'categories'

  // Form states
  const [catName, setCatName] = useState('');
  const [itemData, setItemData] = useState({
    category: '',
    name: '',
    description: '',
    price: '',
    type: 'veg'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [catRes, itemRes] = await Promise.all([
        API.get('/menu/categories'),
        API.get('/menu/items')
      ]);
      setCategories(catRes.data.categories || []);
      setMenuItems(itemRes.data.menuItems || []);
    } catch (err) {
      console.error('Error fetching menu:', err);
    } finally {
      setLoading(false);
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await API.post('/menu/categories', { name: catName });
      setCatName('');
      fetchData();
      alert('Category added!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding category');
    }
  };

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
      alert(err.response?.data?.message || 'Error adding item');
    }
  };

  const deleteItem = async (itemId) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await API.delete(`/menu/items/${itemId}`);
      fetchData();
      alert('Item deleted!');
    } catch (err) {
      alert('Failed to delete item');
    }
  };

  const deleteCategory = async (catId) => {
    if (!window.confirm('Delete this category? All items in it will be affected.')) return;
    try {
      await API.delete(`/menu/categories/${catId}`);
      fetchData();
      alert('Category deleted!');
    } catch (err) {
      alert('Failed to delete category');
    }
  };

  if (loading) return (
    <div className="menu-loading">
      <style>{`
        .menu-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          gap: 16px;
        }
        .menu-loading .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e2e8f0;
          border-top-color: #f97316;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .menu-loading p {
          color: #64748b;
          font-size: 14px;
          font-weight: 500;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div className="spinner"></div>
      <p>Loading menu...</p>
    </div>
  );

  return (
    <div className="menu-manager">
      <style>{`
        .menu-manager {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        
        /* Header */
        .menu-header {
          margin-bottom: 24px;
        }
        .menu-header h2 {
          font-size: 26px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
          letter-spacing: -0.5px;
        }
        .menu-header p {
          color: #64748b;
          margin: 0;
          font-size: 14px;
          font-weight: 500;
        }
        
        /* Tabs */
        .menu-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
          border-bottom: 2px solid #e2e8f0;
          padding-bottom: 0;
        }
        .menu-tab {
          padding: 12px 20px;
          border: none;
          background: none;
          color: #64748b;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          border-bottom: 3px solid transparent;
          margin-bottom: -2px;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
          min-height: 44px;
        }
        .menu-tab:hover {
          color: #f97316;
          background: #fff7ed;
          border-radius: 8px 8px 0 0;
        }
        .menu-tab.active {
          color: #f97316;
          border-bottom-color: #f97316;
          background: #fff7ed;
          border-radius: 8px 8px 0 0;
        }
        .tab-badge {
          background: #e2e8f0;
          color: #475569;
          padding: 2px 8px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 700;
        }
        .menu-tab.active .tab-badge {
          background: #fed7aa;
          color: #c2410c;
        }
        
        /* Cards */
        .menu-card {
          background: white;
          padding: 24px;
          border-radius: 16px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }
        .menu-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        .card-title {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 20px 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .card-title-icon {
          font-size: 24px;
        }
        
        /* Form Grid */
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-group.full-width {
          grid-column: 1 / -1;
        }
        .form-label {
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .form-input,
        .form-select {
          padding: 12px 14px;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          color: #0f172a;
          background: white;
          transition: all 0.2s;
          min-height: 44px;
          width: 100%;
        }
        .form-input:focus,
        .form-select:focus {
          outline: none;
          border-color: #f97316;
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .form-input::placeholder {
          color: #94a3b8;
        }
        .form-select {
          cursor: pointer;
        }
        
        /* Type Toggle */
        .type-toggle {
          display: flex;
          gap: 8px;
          background: #f1f5f9;
          padding: 4px;
          border-radius: 10px;
        }
        .type-option {
          flex: 1;
          padding: 10px 16px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 44px;
          color: #64748b;
          background: transparent;
        }
        .type-option.active.veg {
          background: #ecfdf5;
          color: #059669;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .type-option.active.non-veg {
          background: #fef2f2;
          color: #dc2626;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .type-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }
        .type-dot.veg { background: #10b981; }
        .type-dot.non-veg { background: #ef4444; }
        
        /* Buttons */
        .btn-submit {
          padding: 12px 28px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 44px;
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
        }
        .btn-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(249, 115, 22, 0.4);
        }
        .btn-submit:active {
          transform: translateY(0);
        }
        
        /* Category Form */
        .cat-form {
          display: flex;
          gap: 12px;
          align-items: flex-end;
        }
        .cat-form .form-group {
          flex: 1;
        }
        
        /* Menu Items Grid */
        .items-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        .item-card {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 14px;
          padding: 20px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .item-card:hover {
          border-color: #f97316;
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.08);
        }
        .item-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 100%;
          background: #e2e8f0;
          transition: background 0.3s;
        }
        .item-card.veg::before { background: #10b981; }
        .item-card.non-veg::before { background: #ef4444; }
        
        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }
        .item-name {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
          line-height: 1.4;
        }
        .item-price {
          font-size: 18px;
          font-weight: 800;
          color: #f97316;
          white-space: nowrap;
        }
        .item-category {
          display: inline-block;
          padding: 4px 10px;
          background: #f1f5f9;
          color: #475569;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .item-desc {
          color: #64748b;
          font-size: 13px;
          line-height: 1.5;
          margin: 0 0 12px 0;
        }
        .item-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          border-top: 1px solid #f1f5f9;
        }
        .item-type-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 20px;
        }
        .item-type-badge.veg {
          background: #ecfdf5;
          color: #059669;
        }
        .item-type-badge.non-veg {
          background: #fef2f2;
          color: #dc2626;
        }
        .item-actions {
          display: flex;
          gap: 8px;
        }
        .btn-icon {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          transition: all 0.2s;
        }
        .btn-icon.delete {
          background: #fef2f2;
          color: #dc2626;
        }
        .btn-icon.delete:hover {
          background: #dc2626;
          color: white;
        }
        
        /* Category List */
        .categories-list {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .category-chip {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 18px;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          color: #475569;
          transition: all 0.3s;
        }
        .category-chip:hover {
          border-color: #f97316;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.06);
        }
        .cat-delete-btn {
          background: none;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          font-size: 18px;
          padding: 0;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s;
        }
        .cat-delete-btn:hover {
          background: #fef2f2;
          color: #dc2626;
        }
        
        /* Empty State */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          text-align: center;
          background: #f8fafc;
          border-radius: 16px;
          border: 2px dashed #e2e8f0;
        }
        .empty-icon {
          font-size: 48px;
          margin-bottom: 12px;
          opacity: 0.5;
        }
        .empty-title {
          font-size: 16px;
          font-weight: 700;
          color: #475569;
          margin: 0 0 4px 0;
        }
        .empty-hint {
          font-size: 14px;
          color: #94a3b8;
          margin: 0;
        }
        
        /* Section Header */
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .section-header h3 {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }
        .item-count {
          font-size: 13px;
          color: #64748b;
          font-weight: 600;
          background: #f1f5f9;
          padding: 4px 12px;
          border-radius: 100px;
        }
        
        /* Animations */
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .menu-card {
          animation: fadeIn 0.4s ease;
        }
        
        /* Responsive */
        @media (max-width: 768px) {
          .menu-header h2 { font-size: 22px; }
          .menu-tabs { gap: 4px; }
          .menu-tab {
            padding: 10px 14px;
            font-size: 13px;
          }
          .menu-card {
            padding: 20px;
            border-radius: 14px;
          }
          .form-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .cat-form {
            flex-direction: column;
            align-items: stretch;
          }
          .items-grid {
            grid-template-columns: 1fr;
          }
          .item-card {
            padding: 16px;
          }
          .item-header {
            flex-direction: column;
            gap: 8px;
          }
          .section-header {
            flex-direction: column;
            gap: 8px;
            align-items: flex-start;
          }
        }
        
        @media (max-width: 480px) {
          .menu-card {
            padding: 16px;
            border-radius: 12px;
          }
          .card-title {
            font-size: 16px;
          }
          .btn-submit {
            width: 100%;
            justify-content: center;
          }
          .type-toggle {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="menu-header">
        <h2>🍽️ Menu Management</h2>
        <p>Manage your restaurant menu, categories, and items</p>
      </div>

      {/* Tabs */}
      <div className="menu-tabs">
        <button 
          className={`menu-tab ${activeTab === 'items' ? 'active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          <span>🍕</span>
          <span>Menu Items</span>
          <span className="tab-badge">{menuItems.length}</span>
        </button>
        <button 
          className={`menu-tab ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <span>📂</span>
          <span>Categories</span>
          <span className="tab-badge">{categories.length}</span>
        </button>
      </div>

      {activeTab === 'items' && (
        <>
          {/* Add Item Form */}
          <div className="menu-card">
            <h3 className="card-title">
              <span className="card-title-icon">➕</span>
              Add New Item
            </h3>
            <form onSubmit={addItem}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="form-select"
                    value={itemData.category}
                    onChange={(e) => setItemData({ ...itemData, category: e.target.value })}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Item Name *</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="e.g., Paneer Tikka"
                    value={itemData.name}
                    onChange={(e) => setItemData({ ...itemData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Description</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Brief description of the dish"
                    value={itemData.description}
                    onChange={(e) => setItemData({ ...itemData, description: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input
                    className="form-input"
                    type="number"
                    min="1"
                    placeholder="Enter price"
                    value={itemData.price}
                    onChange={(e) => setItemData({ ...itemData, price: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Type</label>
                  <div className="type-toggle">
                    <button
                      type="button"
                      className={`type-option veg ${itemData.type === 'veg' ? 'active' : ''}`}
                      onClick={() => setItemData({ ...itemData, type: 'veg' })}
                    >
                      <span className="type-dot veg"></span>
                      Veg
                    </button>
                    <button
                      type="button"
                      className={`type-option non-veg ${itemData.type === 'non-veg' ? 'active' : ''}`}
                      onClick={() => setItemData({ ...itemData, type: 'non-veg' })}
                    >
                      <span className="type-dot non-veg"></span>
                      Non-Veg
                    </button>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-submit">
                <span>➕</span>
                Add to Menu
              </button>
            </form>
          </div>

          {/* Items List */}
          <div className="menu-card">
            <div className="section-header">
              <h3>📋 Your Menu</h3>
              <span className="item-count">{menuItems.length} items</span>
            </div>
            
            {menuItems.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">🍽️</span>
                <p className="empty-title">No items yet</p>
                <p className="empty-hint">Add your first dish using the form above!</p>
              </div>
            ) : (
              <div className="items-grid">
                {menuItems.map((item) => (
                  <div key={item._id} className={`item-card ${item.type}`}>
                    <div className="item-header">
                      <div>
                        <span className="item-category">{item.category?.name || 'Uncategorized'}</span>
                        <h4 className="item-name">{item.name}</h4>
                      </div>
                      <span className="item-price">₹{item.price}</span>
                    </div>
                    {item.description && (
                      <p className="item-desc">{item.description}</p>
                    )}
                    <div className="item-footer">
                      <span className={`item-type-badge ${item.type}`}>
                        <span className={`type-dot ${item.type}`}></span>
                        {item.type === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
                      </span>
                      <div className="item-actions">
                        <button 
                          className="btn-icon delete" 
                          onClick={() => deleteItem(item._id)}
                          title="Delete item"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'categories' && (
        <>
          {/* Add Category Form */}
          <div className="menu-card">
            <h3 className="card-title">
              <span className="card-title-icon">📂</span>
              Add New Category
            </h3>
            <form onSubmit={addCategory} className="cat-form">
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g., Starters, Main Course, Desserts"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-submit">
                <span>➕</span>
                Add Category
              </button>
            </form>
          </div>

          {/* Categories List */}
          <div className="menu-card">
            <div className="section-header">
              <h3>📂 All Categories</h3>
              <span className="item-count">{categories.length} categories</span>
            </div>
            
            {categories.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">📂</span>
                <p className="empty-title">No categories yet</p>
                <p className="empty-hint">Create categories to organize your menu!</p>
              </div>
            ) : (
              <div className="categories-list">
                {categories.map((cat) => (
                  <div key={cat._id} className="category-chip">
                    <span>{cat.name}</span>
                    <button 
                      className="cat-delete-btn" 
                      onClick={() => deleteCategory(cat._id)}
                      title="Delete category"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default MenuManager;