import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Check, X } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart } = useCart();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group bg-card rounded-xl border border-border overflow-hidden card-hover"
    >
      <Link to={`/shop/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
          
          {/* Category Badge */}
          <Badge className="absolute top-3 left-3 bg-secondary text-secondary-foreground">
            {product.category}
          </Badge>

          {/* Stock Badge */}
          <div className="absolute top-3 right-3">
            {product.in_stock ? (
              <Badge className="bg-success text-success-foreground flex items-center gap-1">
                <Check className="w-3 h-3" />
                In Stock
              </Badge>
            ) : (
              <Badge className="bg-destructive text-destructive-foreground flex items-center gap-1">
                <X className="w-3 h-3" />
                Out of Stock
              </Badge>
            )}
          </div>
        </div>
      </Link>

      <div className="p-4 lg:p-5">
        <Link to={`/shop/${product.slug}`}>
          <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-lg font-bold text-gradient">
            {formatCurrency(product.price)}
          </p>
          
          <Button
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
            disabled={!product.in_stock}
            className="solar-gradient text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <ShoppingCart className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
