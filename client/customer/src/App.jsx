import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import QRScan from './components/QRScan';
import CustomerMenu from './components/CustomerMenu';
import OrderSuccess from './components/OrderSuccess';
import CustomerBill from './pages/CustomerBill';
import CustomerLanding from './pages/CustomerLanding';

function App() {
  return (
    <Router>
      <div className="customer-container">
        <Routes>
          <Route path="/" element={<QRScan />} />
          <Route path="/menu/:tableId" element={<CustomerMenu />} />
          <Route path="/success" element={<OrderSuccess />} />
          <Route path="/bill/:orderId" element={<CustomerBill />} /> 
          <Route path="/" element={<CustomerLanding />} /> 
        </Routes>
      </div>
    </Router>
  );
}

export default App;