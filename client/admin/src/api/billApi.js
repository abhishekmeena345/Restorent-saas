import API from '../api';   // ⬅️ src/api.js se import (up one level)

// ==========================================
// 📌 BILL API CALLS
// ==========================================

// Generate bill from order
export const generateBill = (orderId) => 
  API.post(`/bills/generate/${orderId}`);

// Get all bills
export const getBills = (params = {}) => 
  API.get('/bills', { params });

// Get active bills
export const getActiveBills = () => 
  API.get('/bills/active');

// Get single bill
export const getBill = (id) => 
  API.get(`/bills/${id}`);

// Get bill by order
export const getBillByOrder = (orderId) => 
  API.get(`/bills/order/${orderId}`);

// Split bill
export const splitBill = (id, data) => 
  API.post(`/bills/${id}/split`, data);

// Process payment
export const processPayment = (id, data) => 
  API.post(`/bills/${id}/pay`, data);

// Add discount
export const addDiscount = (id, data) => 
  API.put(`/bills/${id}/discount`, data);

// Get receipt
export const getReceipt = (id) => 
  API.get(`/bills/${id}/receipt`);

// Cancel bill
export const cancelBill = (id, data) => 
  API.put(`/bills/${id}/cancel`, data);