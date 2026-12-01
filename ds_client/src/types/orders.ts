export interface OrderItem {
  id: number;
  product: number;
  product_name: string;
  product_image: string | null;
  quantity: number;
  price: string | number;
  subtotal: string | number;
}

export interface OrderPayment {
  id: number;
  payment_method: string;
  amount: string | number;
  transaction_id: string | null;
  payment_status: string;
  paid_at: string | null;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  user: number;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  items: OrderItem[];
  total: string | number;
  order_status: string;
  delivery_status: string;
  payments: OrderPayment[];
  created_at: string;
  updated_at: string;
}

export interface OrderFilters {
  page: number;
  page_size: number;
  q?: string;
  status?: string;
  delivery_status?: string;
  payment_status?: string;
}