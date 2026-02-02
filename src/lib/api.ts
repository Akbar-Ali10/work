import { supabase } from '@/integrations/supabase/client';
import { Product, Order, OrderItem } from '@/types';

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  
  return (data || []).map(p => ({
    ...p,
    specs: Array.isArray(p.specs) ? p.specs : JSON.parse(p.specs as unknown as string || '[]')
  })) as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  
  return {
    ...data,
    specs: Array.isArray(data.specs) ? data.specs : JSON.parse(data.specs as unknown as string || '[]')
  } as Product;
}

export async function getCategories(): Promise<string[]> {
  const { data, error } = await supabase
    .from('products')
    .select('category');

  if (error) throw error;
  
  const categories = [...new Set((data || []).map(p => p.category))];
  return categories.sort();
}

export async function createOrder(
  orderData: Omit<Order, 'id' | 'created_at' | 'updated_at' | 'delivered_at' | 'order_items'>,
  items: { product_id: string; product_name: string; qty: number; price: number }[]
): Promise<Order> {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert(orderData)
    .select()
    .single();

  if (orderError) throw orderError;

  const orderItems = items.map(item => ({
    ...item,
    order_id: order.id,
  }));

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItems);

  if (itemsError) throw itemsError;

  return order as unknown as Order;
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();

  if (orderError) throw orderError;
  if (!order) return null;

  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId);

  if (itemsError) throw itemsError;

  return {
    ...order,
    order_items: items || [],
  } as unknown as Order;
}

export async function getAllOrders(): Promise<Order[]> {
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (ordersError) throw ordersError;

  const orderIds = (orders || []).map(o => o.id);
  
  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('*')
    .in('order_id', orderIds);

  if (itemsError) throw itemsError;

  return (orders || []).map(order => ({
    ...order,
    order_items: (items || []).filter(item => item.order_id === order.id),
  })) as unknown as Order[];
}

export async function updateOrderStatus(
  orderId: string,
  status: string,
  deliveredAt?: string
): Promise<void> {
  const updateData: { status: string; delivered_at?: string } = { status };
  
  if (deliveredAt) {
    updateData.delivered_at = deliveredAt;
  }

  const { error } = await supabase
    .from('orders')
    .update(updateData)
    .eq('id', orderId);

  if (error) throw error;
}

export async function deleteOrder(orderId: string): Promise<void> {
  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('id', orderId);

  if (error) throw error;
}

export async function getOrdersByUserId(userId: string): Promise<Order[]> {
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (ordersError) throw ordersError;

  const orderIds = (orders || []).map(o => o.id);
  
  if (orderIds.length === 0) return [];

  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('*')
    .in('order_id', orderIds);

  if (itemsError) throw itemsError;

  return (orders || []).map(order => ({
    ...order,
    order_items: (items || []).filter(item => item.order_id === order.id),
  })) as unknown as Order[];
}
