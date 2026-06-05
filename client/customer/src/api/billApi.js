import axios from 'axios';

// Backend ka URL
const API = axios.create({
  baseURL: 'https://restorent-saas.onrender.com/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// ==========================================
// 📌 CUSTOMER BILL API
// ==========================================

// Get bill by table (for customer QR view)
export const getBillByTable = (tableId) => 
  API.get(`/public/bills/table/${tableId}`);

// Get bill by order ID
export const getBillByOrder = (orderId) => 
  API.get(`/public/bills/order/${orderId}`);