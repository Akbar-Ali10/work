import { useState } from 'react';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [installation, setInstallation] = useState({ name: '', phone: '', city: '', bill: '' });

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Message sent! We\'ll get back to you soon.');
    setForm({ name: '', email: '', message: '' });
  };

  const handleInstallation = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Installation request submitted!');
    setInstallation({ name: '', phone: '', city: '', bill: '' });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 lg:py-12">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground">Contact Us</h1>
          <p className="mt-2 text-muted-foreground">Get in touch with our solar experts</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-bold mb-4">Send us a Message</h2>
              <form onSubmit={handleContact} className="space-y-4">
                <div><Label>Name</Label><Input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
                <div><Label>Email</Label><Input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
                <div><Label>Message</Label><Textarea required value={form.message} onChange={e => setForm({...form, message: e.target.value})} rows={4} /></div>
                <Button type="submit" className="w-full solar-gradient text-primary-foreground">Send Message</Button>
              </form>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-xl font-bold mb-4">Request Installation Quote</h2>
              <form onSubmit={handleInstallation} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><Label>Name</Label><Input required value={installation.name} onChange={e => setInstallation({...installation, name: e.target.value})} /></div>
                  <div><Label>Phone</Label><Input required value={installation.phone} onChange={e => setInstallation({...installation, phone: e.target.value})} /></div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><Label>City</Label><Input required value={installation.city} onChange={e => setInstallation({...installation, city: e.target.value})} /></div>
                  <div><Label>Monthly Bill (PKR)</Label><Input type="number" required value={installation.bill} onChange={e => setInstallation({...installation, bill: e.target.value})} /></div>
                </div>
                <Button type="submit" className="w-full">Get Quote</Button>
              </form>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="bg-card p-6 rounded-xl border border-border space-y-4">
              <h2 className="text-xl font-bold">Contact Information</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3"><Phone className="w-5 h-5 text-primary" /><span>+92 300 1234567</span></div>
                <div className="flex items-center gap-3"><Mail className="w-5 h-5 text-primary" /><span>info@solariq.pk</span></div>
                <div className="flex items-center gap-3"><MapPin className="w-5 h-5 text-primary" /><span>123 Solar Street, Lahore, Pakistan</span></div>
              </div>
              <a href="https://wa.me/923001234567" target="_blank" rel="noopener noreferrer">
                <Button className="w-full bg-green-500 hover:bg-green-600 text-white mt-4">
                  <MessageCircle className="w-4 h-4 mr-2" /> Chat on WhatsApp
                </Button>
              </a>
            </div>

            <div className="bg-muted rounded-xl overflow-hidden h-64 flex items-center justify-center">
              <p className="text-muted-foreground">Map Placeholder</p>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
