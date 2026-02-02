import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, MessageCircle, Home } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { getOrderById } from '@/lib/api';
import { formatCurrency } from '@/lib/formatters';
import { Order } from '@/types';

export default function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (orderId) {
      getOrderById(orderId).then(setOrder).catch(console.error);
    }
  }, [orderId]);

  const whatsappMessage = order ? encodeURIComponent(
    `🛒 New Order - SolarIQ\n\n` +
    `📋 Order ID: ${order.tracking_note || order.id.slice(0, 8)}\n` +
    `👤 Name: ${order.customer_name}\n📱 Phone: ${order.phone}\n📍 Address: ${order.address}, ${order.city}\n\n` +
    `📦 Items:\n${order.order_items?.map(i => `- ${i.product_name} × ${i.qty} = ${formatCurrency(i.price * i.qty)}`).join('\n')}\n\n` +
    `💰 Total: ${formatCurrency(order.total)}\n💳 Payment: ${order.payment_method}`
  ) : '';

  return (
    <Layout>
      <div className="container mx-auto px-4 py-16 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-lg mx-auto">
          <div className="w-20 h-20 mx-auto solar-gradient rounded-full flex items-center justify-center shadow-glow">
            <CheckCircle className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-foreground">Order Placed Successfully!</h1>
          <p className="mt-2 text-muted-foreground">Thank you for your order. You'll receive a confirmation soon.</p>

          {order && (
            <div className="mt-8 bg-card p-6 rounded-xl border border-border text-left">
              <p className="text-sm text-muted-foreground">Tracking ID</p>
              <p className="font-mono font-bold text-lg">{order.tracking_note}</p>
              <div className="mt-4 pt-4 border-t space-y-2 text-sm">
                {order.order_items?.map(item => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.product_name} × {item.qty}</span>
                    <span>{formatCurrency(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t flex justify-between font-bold">
                <span>Total</span><span className="text-gradient">{formatCurrency(order.total)}</span>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <a href={`https://wa.me/923001234567?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer">
              <Button className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white">
                <MessageCircle className="w-4 h-4 mr-2" /> Send via WhatsApp
              </Button>
            </a>
            <Link to="/">
              <Button variant="outline" className="w-full sm:w-auto"><Home className="w-4 h-4 mr-2" /> Back to Home</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
