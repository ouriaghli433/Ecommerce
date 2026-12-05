import { Check, Loader2, Package, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MoneyDisplay } from '@/components/common';
import { useAddToCart } from '@/features/cart/useCart';
import type { Category, Product } from '@/types';
import { cn } from '@/utils/cn';
import { getPrimaryProductImage } from '@/utils/product';
import { getCategoryLabel, getProductTitle } from '@/utils/catalogDisplay';

interface ProductCardProps {
  product: Product;
  category?: Category;
}

export function ProductCard({ product, category }: ProductCardProps) {
  const addToCart = useAddToCart();
  const [justAdded, setJustAdded] = useState(false);
  const primaryImage = getPrimaryProductImage(product);
  const isAdding =
    addToCart.isPending && addToCart.variables?.product_id === product.id;

  const handleQuickAdd = () => {
    addToCart.mutate(
      { product_id: product.id, quantity: 1 },
      {
        onSuccess: () => {
          setJustAdded(true);
          window.setTimeout(() => setJustAdded(false), 1400);
        },
      }
    );
  };

  return (
    <article className="group flex flex-col justify-between rounded-[24px] bg-[#F5F5F7] p-6 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#EFEFF2] hover:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.09)]">
      {/* Top Meta & Title */}
      <div className="space-y-1">
        {category && (
          <p className="text-[11px] font-medium tracking-[0.02em] text-[#86868B]">
            {getCategoryLabel(category)}
          </p>
        )}
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 block text-[16px] font-semibold leading-[1.3] tracking-[-0.015em] text-[#1D1D1F] transition-colors group-hover:text-[#0071E3]"
        >
          {getProductTitle(product)}
        </Link>
      </div>

      {/* Studio Product Image */}
      <Link
        to={`/products/${product.id}`}
        className="my-5 flex h-48 items-center justify-center overflow-hidden rounded-[16px]"
      >
        {primaryImage ? (
          <img
            src={primaryImage.image_url}
            alt={getProductTitle(product)}
            loading="lazy"
            className={cn(
              'max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.05]',
              ['APL-IP16PM-256', 'APL-IP16-128'].includes(product.sku) &&
                'scale-[1.8] group-hover:scale-[1.9]',
              product.sku === 'SAM-ZFOLD6-256' &&
                'fold-product-image scale-[1.22] group-hover:scale-[1.3]'
            )}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#C5C5CA]">
            <Package className="h-12 w-12 stroke-[1.5]" />
          </div>
        )}
      </Link>

      {/* Bottom Price & Quick Add */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <MoneyDisplay
          amountInCentimes={product.price}
          className="text-[15px] font-semibold tracking-[-0.01em] text-[#1D1D1F]"
        />

        <button
          type="button"
          disabled={isAdding}
          aria-label={`Add ${getProductTitle(product)} to cart`}
          title="Add to bag"
          onClick={handleQuickAdd}
          className={cn(
            'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-all duration-200 active:scale-95 disabled:opacity-60',
            justAdded
              ? 'bg-[#1D8348] text-white'
              : 'bg-white text-[#1D1D1F] hover:bg-[#0071E3] hover:text-white'
          )}
        >
          {isAdding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : justAdded ? (
            <Check className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </button>
      </div>
    </article>
  );
}
