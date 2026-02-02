import { useState } from 'react';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { getOrderById } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Order } from '@/types';
import { Search, Package } from 'lucide-react';

export default function TrackOrderPage() {
  const [trackingId, setTrackingId] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const result = await getOrderById(trackingId);
      setOrder(result);
    } catch (err) {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 lg:py-12">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground">Track Your Order</h1>
          <p className="mt-2 text-muted-foreground">Enter your order ID to check status</p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto">
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input placeholder="Enter Order ID or Tracking ID" value={trackingId} onChange={e => setTrackingId(e.target.value)} className="flex-1" />
            <Button type="submit" disabled={loading} className="solar-gradient text-primary-foreground">
              <Search className="w-4 h-4" />
            </Button>
          </form>
        </motion.div>

        {searched && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 max-w-lg mx-auto">
            {order ? (
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-primary" />
                    <span className="font-mono text-sm">{order.tracking_note || order.id.slice(0, 8)}</span>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Customer</span><span>{order.customer_name}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span>{formatDate(order.created_at)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-bold">{formatCurrency(order.total)}</span></div>
                </div>
                {order.order_items && order.order_items.length > 0 && (
                  <div className="mt-4 pt-4 border-t space-y-2">
                    <p className="font-medium text-sm">Items</p>
                    {order.order_items.map(item => (
                      <div key={item.id} className="text-sm flex justify-between text-muted-foreground">
                        <span>{item.product_name} × {item.qty}</span>
                        <span>{formatCurrency(item.price * item.qty)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No order found with this ID</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
