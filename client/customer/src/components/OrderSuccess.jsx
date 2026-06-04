import { useLocation, useNavigate } from 'react-router-dom';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { kotNumber, tableId } = location.state || {};

  const handleNewOrder = () => {
    navigate('/');
  };

  return (
    <div className="c-success">
      <div className="c-success-icon">✅</div>
      <h1 className="c-success-title">Order Placed!</h1>
      <p className="c-success-text">
        Your order has been sent to the kitchen
      </p>
      
      {kotNumber && (
        <div className="c-success-kot">
          KOT: {kotNumber}
        </div>
      )}
      
      <p style={{ color: '#64748b', marginBottom: '32px', fontSize: '14px' }}>
        Table: {tableId?.slice(-4) || 'N/A'}
      </p>
      
      <button className="c-success-btn" onClick={handleNewOrder}>
        Order More
      </button>
    </div>
  );
};

export default OrderSuccess;