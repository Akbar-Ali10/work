import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem as CartItemType } from '@/types';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/lib/formatters';
import { Button } from '@/components/ui/button';

interface CartItemProps {
  item: CartItemType;
}

export function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();
  const { product, qty } = item;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex gap-4 p-4 bg-card rounded-xl border border-border"
    >
      {/* Product Image */}
      <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
            No Image
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-foreground line-clamp-2">{product.name}</h3>
        <p className="text-sm text-muted-foreground mt-1">{product.category}</p>
        <p className="font-bold text-primary mt-2">{formatCurrency(product.price)}</p>
      </div>

      {/* Quantity Controls */}
      <div className="flex flex-col items-end justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => removeFromCart(product.id)}
          className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8"
        >
          <Trash2 className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => updateQuantity(product.id, qty - 1)}
            className="h-7 w-7"
          >
            <Minus className="w-3 h-3" />
          </Button>
          <span className="w-8 text-center font-medium text-sm">{qty}</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => updateQuantity(product.id, qty + 1)}
            className="h-7 w-7"
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>

        <p className="font-bold text-foreground text-sm">
          {formatCurrency(product.price * qty)}
        </p>
      </div>
    </motion.div>
  );
}
