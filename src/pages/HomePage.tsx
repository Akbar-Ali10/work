import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { ArrowRight, Shield, Truck, Headphones, Sun, Battery, Lightbulb, Cable, Zap, Settings } from 'lucide-react';

const features = [
  { icon: Shield, title: 'Genuine Products', description: 'All products are 100% authentic with manufacturer warranty' },
  { icon: Truck, title: 'Fast Delivery', description: 'Swift nationwide delivery to your doorstep' },
  { icon: Headphones, title: 'Expert Support', description: '24/7 technical support from solar experts' },
];

const categories = [
  { name: 'Solar Panels', icon: Sun, color: 'bg-primary/10 text-primary' },
  { name: 'Inverters', icon: Zap, color: 'bg-accent/10 text-accent' },
  { name: 'Batteries', icon: Battery, color: 'bg-success/10 text-success' },
  { name: 'Bulbs', icon: Lightbulb, color: 'bg-warning/10 text-warning' },
  { name: 'Wiring', icon: Cable, color: 'bg-info/10 text-info' },
  { name: 'Accessories', icon: Settings, color: 'bg-secondary text-secondary-foreground' },
];

const testimonials = [
  { name: 'Ahmed Khan', role: 'Homeowner', text: 'SolarIQ helped me save 80% on my electricity bills. The installation was seamless and the team was very professional.' },
  { name: 'Sara Ali', role: 'Business Owner', text: 'Best prices in the market with genuine products. Their after-sales support is exceptional.' },
  { name: 'Hassan Malik', role: 'Engineer', text: 'As an engineer, I appreciate the quality of their products. Highly recommend for any solar project.' },
];

export default function HomePage() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 pattern-grid opacity-10" />
        <div className="container mx-auto px-4 py-20 lg:py-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-4xl lg:text-6xl font-bold text-white leading-tight">
              SolarIQ — Solar & Electrical Products for{' '}
              <span className="text-gradient">Smart Homes</span>
            </h1>
            <p className="mt-6 text-lg lg:text-xl text-white/70">
              Premium solar panels, inverters, batteries and electrical accessories. Power your future with clean, sustainable energy.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/shop">
                <Button size="lg" className="solar-gradient text-primary-foreground w-full sm:w-auto shadow-glow">
                  Shop Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 w-full sm:w-auto">
                  Get Consultation
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 lg:py-24 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="bg-card p-6 lg:p-8 rounded-2xl border border-border card-hover text-center"
              >
                <div className="w-14 h-14 mx-auto solar-gradient rounded-xl flex items-center justify-center shadow-glow">
                  <feature.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground">Shop by Category</h2>
            <p className="mt-4 text-muted-foreground">Find everything you need for your solar installation</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <motion.div key={cat.name} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} viewport={{ once: true }}>
                <Link to={`/shop?category=${encodeURIComponent(cat.name)}`} className="block p-6 bg-card rounded-xl border border-border hover:border-primary/50 transition-all text-center card-hover">
                  <div className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center ${cat.color}`}>
                    <cat.icon className="w-6 h-6" />
                  </div>
                  <p className="mt-3 font-medium text-foreground">{cat.name}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-24 bg-muted/50">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground">What Our Customers Say</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="bg-card p-6 rounded-2xl border border-border">
                <p className="text-muted-foreground italic">"{t.text}"</p>
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="font-semibold text-foreground">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="hero-gradient rounded-3xl p-8 lg:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 pattern-grid opacity-10" />
            <div className="relative">
              <h2 className="text-3xl lg:text-4xl font-bold text-white">Ready to Go Solar?</h2>
              <p className="mt-4 text-white/70 max-w-2xl mx-auto">Start your journey to energy independence today. Browse our collection of premium solar products.</p>
              <Link to="/shop">
                <Button size="lg" className="mt-8 solar-gradient text-primary-foreground shadow-glow">
                  Shop Now <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
