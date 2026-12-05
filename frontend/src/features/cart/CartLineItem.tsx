import { Minus, Package, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MoneyDisplay } from '@/components/common';
import { useProducts } from '@/features/products/useProducts';
import type { CartLine } from '@/types';
import { getProductTitle } from '@/utils/catalogDisplay';
import { getPrimaryProductImage } from '@/utils/product';

interface CartLineItemProps {
  line: CartLine;
  onUpdateQuantity: (cartLineId: string, quantity: number) => void;
  onRemove: (cartLineId: string) => void;
  isUpdating?: boolean;
  onNavigate?: () => void;
}

export function CartLineItem({
  line,
  onUpdateQuantity,
  onRemove,
  isUpdating = false,
  onNavigate,
}: CartLineItemProps) {
  const { data: catalogProducts } = useProducts();
  const enrichedProduct =
    catalogProducts?.find((p) => p.id === line.product_id) ?? line.product;
  const primaryImage = getPrimaryProductImage(enrichedProduct);
  const productTitle = enrichedProduct ? getProductTitle(enrichedProduct) : 'Product';
  const lineTotal = line.unit_price * line.quantity;

  return (
    <div className="flex gap-4 py-5">
      <Link
        to={`/products/${line.product_id}`}
        onClick={onNavigate}
        className="flex h-22 w-22 shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-[#F5F5F7] p-2.5 transition-opacity hover:opacity-85"
      >
        {primaryImage ? (
          <img
            src={primaryImage.image_url}
            alt={productTitle}
            className="max-h-full max-w-full object-contain mix-blend-multiply"
          />
        ) : (
          <Package className="h-6 w-6 text-[#C5C5CA]" />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              to={`/products/${line.product_id}`}
              onClick={onNavigate}
              className="line-clamp-2 text-[15px] font-semibold leading-snug text-[#1D1D1F] transition-colors hover:text-[#0071E3]"
            >
              {productTitle}
            </Link>
            <p className="mt-0.5 text-[12px] text-[#6E6E73]">
              <MoneyDisplay amountInCentimes={line.unit_price} /> each
            </p>
          </div>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onRemove(line.id)}
            aria-label={`Remove ${productTitle} from cart`}
            className="rounded-full p-1.5 text-[#86868B] transition-colors hover:bg-[#FFF0F0] hover:text-[#D70015] disabled:opacity-45"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-full border border-[#D2D2D7] bg-white p-0.5">
            <button
              type="button"
              disabled={isUpdating || line.quantity <= 1}
              onClick={() => onUpdateQuantity(line.id, line.quantity - 1)}
              aria-label="Decrease quantity"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] disabled:opacity-35"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-8 text-center text-[13px] font-semibold tabular-nums text-[#1D1D1F]">
              {line.quantity}
            </span>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onUpdateQuantity(line.id, line.quantity + 1)}
              aria-label="Increase quantity"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] disabled:opacity-35"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <MoneyDisplay
            amountInCentimes={lineTotal}
            className="text-[15px] font-semibold text-[#1D1D1F]"
          />
        </div>
      </div>
    </div>
  );
}
