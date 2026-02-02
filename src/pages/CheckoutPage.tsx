import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useCart } from '@/contexts/CartContext';
import { createOrder } from '@/lib/api';
import { formatCurrency, generateTrackingId } from '@/lib/formatters';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ customer_name: '', phone: '', city: '', address: '', payment_method: 'COD' });

  const total = getTotal();
  const deliveryFee = total > 50000 ? 0 : 500;
  const grandTotal = total + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    
    setLoading(true);
    try {
      const trackingId = generateTrackingId();
      const order = await createOrder(
        { ...form, delivery_type: 'standard', status: 'pending', total: grandTotal, user_id: null, tracking_note: trackingId },
        items.map(item => ({ product_id: item.product.id, product_name: item.product.name, qty: item.qty, price: item.product.price }))
      );
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order-success?orderId=${order.id}`);
    } catch (err) {
      console.error('Error placing order:', err);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-bold mb-8">Checkout</motion.h1>
        
        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 space-y-6">
            <div className="bg-card p-6 rounded-xl border border-border space-y-4">
              <h2 className="text-xl font-bold">Delivery Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><Label>Full Name *</Label><Input required value={form.customer_name} onChange={e => setForm({...form, customer_name: e.target.value})} /></div>
                <div><Label>Phone Number *</Label><Input required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
              </div>
              <div><Label>City *</Label><Input required value={form.city} onChange={e => setForm({...form, city: e.target.value})} /></div>
              <div><Label>Full Address *</Label><Input required value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></div>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border space-y-4">
              <h2 className="text-xl font-bold">Payment Method</h2>
              <RadioGroup value={form.payment_method} onValueChange={v => setForm({...form, payment_method: v})}>
                <div className="flex items-center space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="COD" id="cod" />
                  <Label htmlFor="cod" className="cursor-pointer flex-1">Cash on Delivery</Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card" className="cursor-pointer flex-1">Credit/Debit Card (Stripe)</Label>
                </div>
              </RadioGroup>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:sticky lg:top-24 h-fit">
            <div className="bg-card p-6 rounded-xl border border-border space-y-4">
              <h2 className="text-xl font-bold">Order Summary</h2>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {items.map(item => (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.product.name} × {item.qty}</span>
                    <span>{formatCurrency(item.product.price * item.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(total)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}</span></div>
              </div>
              <div className="pt-4 border-t flex justify-between font-bold text-lg">
                <span>Total</span><span className="text-gradient">{formatCurrency(grandTotal)}</span>
              </div>
              <Button type="submit" disabled={loading} className="w-full solar-gradient text-primary-foreground">
                {loading ? 'Placing Order...' : 'Place Order'}
              </Button>
            </div>
          </motion.div>
        </form>
      </div>
    </Layout>
  );
}
