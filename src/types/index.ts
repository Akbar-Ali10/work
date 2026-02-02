export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  price: number;
  image_url: string | null;
  in_stock: boolean;
  specs: string[];
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product: Product;
  qty: number;
}

export interface Order {
  id: string;
  user_id: string | null;
  customer_name: string;
  phone: string;
  city: string;
  address: string;
  delivery_type: string;
  payment_method: string;
  status: OrderStatus;
  total: number;
  tracking_note: string | null;
  created_at: string;
  delivered_at: string | null;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  qty: number;
  price: number;
  created_at: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface Profile {
  id: string;
  user_id: string;
  name: string | null;
  role: 'admin' | 'customer';
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'customer';
}

export interface KPIData {
  todayOrders: number;
  todaySales: number;
  deliveredToday: number;
  pendingOrders: number;
  shippedOrders: number;
  cancelledOrders: number;
}

export interface MonthlyData {
  thisMonthOrders: number;
  thisMonthSales: number;
  deliveryRate: number;
  avgOrderValue: number;
}

export interface ChartDataPoint {
  date: string;
  orders?: number;
  sales?: number;
}

export interface StatusBreakdown {
  status: string;
  count: number;
  fill: string;
}
