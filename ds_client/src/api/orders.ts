import api from "./axios";
import { OrderFilters } from "../types/orders";

export interface OrderUpdateData {
  order_status?: string;
  delivery_status?: string;
}

export const fetchOrders = () => api.get("/orders/list-orders/");
export const fetchOrder = (order_id: number) =>
  api.get(`/orders/get-order/${order_id}/`);
export const createOrder = (data: any) =>
  api.post("/orders/create-order/", data);
export const cancelOrder = (order_id: number) =>
  api.get(`/orders/${order_id}/cancel/`);
export const fetchPayments = () => api.get("/payments/list-payments/");
export const createPayment = () => api.get("/payments/create/");
export const mpesaCallBack = () => api.get("/payments/mpesa/callback/");

export const fetchAdminAnalytics = (period: string) => {
  return api.get("/admin/orders/advanced-analytics/", { params: { period } });
};

export const fetchAdminOrders = (params?: OrderFilters) => {
  return api.get("/admin/orders/", { params } );
};

export const fetchAdminOrder = (orderId: number) => {
 return api.get(`/admin/orders/${orderId}`);
};

export const updateAdminOrder = (orderId: number, data: OrderUpdateData) => {
 return api.patch(`/admin/oders/${orderId}/update`, data);
};
