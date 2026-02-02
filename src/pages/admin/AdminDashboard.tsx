import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Layout } from '@/components/layout/Layout';
import { KPICard } from '@/components/admin/KPICard';
import { StatusBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getAllOrders, updateOrderStatus, deleteOrder } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Order, OrderStatus } from '@/types';
import { ShoppingCart, DollarSign, Truck, Clock, Package, XCircle, Search, Trash2, Eye, ChevronRight, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#f59e0b', '#3b82f6', '#f97316', '#22c55e', '#ef4444'];

export default function AdminDashboard() {
  const { signOut, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/auth/login');
    }
  }, [isAdmin, authLoading, navigate]);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await getAllOrders();
      setOrders(data);
    } catch (err) {
      console.error('Error loading orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toDateString();
  const thisMonth = new Date().getMonth();

  const todayOrders = orders.filter(o => new Date(o.created_at).toDateString() === today);
  const monthOrders = orders.filter(o => new Date(o.created_at).getMonth() === thisMonth);

  const kpis = {
    todayOrders: todayOrders.length,
    todaySales: todayOrders.reduce((sum, o) => sum + o.total, 0),
    deliveredToday: todayOrders.filter(o => o.status === 'delivered').length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    shippedOrders: orders.filter(o => o.status === 'shipped').length,
    cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
    thisMonthOrders: monthOrders.length,
    thisMonthSales: monthOrders.reduce((sum, o) => sum + o.total, 0),
    deliveryRate: monthOrders.length > 0 ? Math.round((monthOrders.filter(o => o.status === 'delivered').length / monthOrders.length) * 100) : 0,
    avgOrderValue: monthOrders.length > 0 ? Math.round(monthOrders.reduce((sum, o) => sum + o.total, 0) / monthOrders.length) : 0,
  };

  const statusData = [
    { status: 'Pending', count: orders.filter(o => o.status === 'pending').length, fill: COLORS[0] },
    { status: 'Confirmed', count: orders.filter(o => o.status === 'confirmed').length, fill: COLORS[1] },
    { status: 'Shipped', count: orders.filter(o => o.status === 'shipped').length, fill: COLORS[2] },
    { status: 'Delivered', count: orders.filter(o => o.status === 'delivered').length, fill: COLORS[3] },
    { status: 'Cancelled', count: orders.filter(o => o.status === 'cancelled').length, fill: COLORS[4] },
  ];

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.customer_name.toLowerCase().includes(search.toLowerCase()) || o.id.includes(search);
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const deliveredAt = newStatus === 'delivered' ? new Date().toISOString() : undefined;
      await updateOrderStatus(orderId, newStatus, deliveredAt);
      toast.success(`Order status updated to ${newStatus}`);
      loadOrders();
      setSelectedOrder(null);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (orderId: string) => {
    try {
      await deleteOrder(orderId);
      toast.success('Order deleted');
      loadOrders();
      setDeleteConfirm(null);
    } catch (err) {
      toast.error('Failed to delete order');
    }
  };

  if (authLoading || loading) {
    return <Layout><div className="container mx-auto px-4 py-8">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage orders and view analytics</p>
          </div>
          <Button variant="outline" onClick={() => { signOut(); navigate('/'); }}>
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <KPICard title="Today Orders" value={kpis.todayOrders} icon={ShoppingCart} variant="primary" index={0} />
          <KPICard title="Today Sales" value={formatCurrency(kpis.todaySales)} icon={DollarSign} variant="success" index={1} />
          <KPICard title="Delivered Today" value={kpis.deliveredToday} icon={Truck} variant="success" index={2} />
          <KPICard title="Pending" value={kpis.pendingOrders} icon={Clock} variant="warning" index={3} />
          <KPICard title="Shipped" value={kpis.shippedOrders} icon={Package} variant="primary" index={4} />
          <KPICard title="Cancelled" value={kpis.cancelledOrders} icon={XCircle} variant="danger" index={5} />
        </div>

        {/* Monthly Stats */}
        <div className="grid lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-card p-4 rounded-xl border"><p className="text-sm text-muted-foreground">This Month Orders</p><p className="text-2xl font-bold">{kpis.thisMonthOrders}</p></div>
          <div className="bg-card p-4 rounded-xl border"><p className="text-sm text-muted-foreground">This Month Sales</p><p className="text-2xl font-bold">{formatCurrency(kpis.thisMonthSales)}</p></div>
          <div className="bg-card p-4 rounded-xl border"><p className="text-sm text-muted-foreground">Delivery Rate</p><p className="text-2xl font-bold">{kpis.deliveryRate}%</p></div>
          <div className="bg-card p-4 rounded-xl border"><p className="text-sm text-muted-foreground">Avg Order Value</p><p className="text-2xl font-bold">{formatCurrency(kpis.avgOrderValue)}</p></div>
        </div>

        {/* Chart */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-card p-6 rounded-xl border">
            <h3 className="font-semibold mb-4">Status Breakdown</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={50} outerRadius={80} label>
                  {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-card p-6 rounded-xl border">
            <h3 className="font-semibold mb-4">Delivery Queue</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {orders.filter(o => ['confirmed', 'shipped'].includes(o.status)).slice(0, 5).map(o => (
                <div key={o.id} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                  <div><p className="font-medium text-sm">{o.customer_name}</p><p className="text-xs text-muted-foreground">{o.city}</p></div>
                  <div className="flex gap-2">
                    {o.status === 'confirmed' && <Button size="sm" onClick={() => handleStatusChange(o.id, 'shipped')}>Ship</Button>}
                    {o.status === 'shipped' && <Button size="sm" onClick={() => handleStatusChange(o.id, 'delivered')}>Deliver</Button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-card rounded-xl border">
          <div className="p-4 border-b flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" /></div>
            <Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger><SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="confirmed">Confirmed</SelectItem><SelectItem value="shipped">Shipped</SelectItem><SelectItem value="delivered">Delivered</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent></Select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50"><tr><th className="text-left p-4 text-sm font-medium">Order</th><th className="text-left p-4 text-sm font-medium">Customer</th><th className="text-left p-4 text-sm font-medium">Total</th><th className="text-left p-4 text-sm font-medium">Status</th><th className="text-left p-4 text-sm font-medium">Date</th><th className="text-left p-4 text-sm font-medium">Actions</th></tr></thead>
              <tbody>
                {filteredOrders.slice(0, 20).map(order => (
                  <tr key={order.id} className="border-t hover:bg-muted/30">
                    <td className="p-4 font-mono text-sm">{order.tracking_note || order.id.slice(0, 8)}</td>
                    <td className="p-4"><p className="font-medium">{order.customer_name}</p><p className="text-xs text-muted-foreground">{order.city}</p></td>
                    <td className="p-4 font-medium">{formatCurrency(order.total)}</td>
                    <td className="p-4"><StatusBadge status={order.status} size="sm" /></td>
                    <td className="p-4 text-sm text-muted-foreground">{formatDate(order.created_at)}</td>
                    <td className="p-4"><div className="flex gap-2"><Button size="icon" variant="ghost" onClick={() => setSelectedOrder(order)}><Eye className="w-4 h-4" /></Button><Button size="icon" variant="ghost" className="text-destructive" onClick={() => setDeleteConfirm(order.id)}><Trash2 className="w-4 h-4" /></Button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Detail Dialog */}
        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Order Details</DialogTitle></DialogHeader>
            {selectedOrder && (
              <div className="space-y-4">
                <div className="flex justify-between"><span className="text-muted-foreground">ID</span><span className="font-mono">{selectedOrder.tracking_note}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Customer</span><span>{selectedOrder.customer_name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span>{selectedOrder.phone}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Address</span><span>{selectedOrder.address}, {selectedOrder.city}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span>{selectedOrder.payment_method}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-bold">{formatCurrency(selectedOrder.total)}</span></div>
                <div className="pt-4 border-t">
                  <p className="font-medium mb-2">Update Status</p>
                  <div className="flex flex-wrap gap-2">
                    {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(s => (
                      <Button key={s} size="sm" variant={selectedOrder.status === s ? 'default' : 'outline'} onClick={() => handleStatusChange(selectedOrder.id, s)}>{s}</Button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirm Dialog */}
        <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
          <DialogContent>
            <DialogHeader><DialogTitle>Delete Order?</DialogTitle></DialogHeader>
            <p>This action cannot be undone.</p>
            <DialogFooter><Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button><Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
