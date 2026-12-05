import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  CreditCard,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ErrorState, MoneyDisplay } from '@/components/common';
import { Alert, Badge, Button, buttonStyles, Skeleton } from '@/components/ui';
import { useAddToCart } from '@/features/cart/useCart';
import { useCategoryMap } from '@/features/categories/useCategories';
import { parseApiError } from '@/services/http/errorParser';
import { cn } from '@/utils/cn';
import { getSortedProductImages } from '@/utils/product';
import {
  getCategoryLabel,
  getEnglishAttributes,
  getProductDescription,
  getProductTitle,
} from '@/utils/catalogDisplay';
import { ProductCard } from './ProductCard';
import { useProduct, useProducts } from './useProducts';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const productQuery = useProduct(id);
  const allProductsQuery = useProducts();
  const categoryMap = useCategoryMap();
  const addToCart = useAddToCart();

  const [quantity, setQuantity] = useState(1);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);

  const product = productQuery.data;
  const images = useMemo(() => getSortedProductImages(product), [product]);
  const attributes = useMemo(
    () => getEnglishAttributes(product?.attributes ?? null),
    [product?.attributes]
  );
  const category = product ? categoryMap.get(product.category_id) : undefined;

  useEffect(() => {
    setQuantity(1);
    setCartError(null);
    setSelectedImageId(images[0]?.id ?? null);
  }, [id, images]);

  const activeImage = images.find((img) => img.id === selectedImageId) ?? images[0] ?? null;

  const relatedProducts = useMemo(() => {
    if (!product || !allProductsQuery.data) return [];
    return allProductsQuery.data
      .filter((p) => p.category_id === product.category_id && p.id !== product.id)
      .slice(0, 4);
  }, [product, allProductsQuery.data]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!Number.isInteger(quantity) || quantity < 1) {
      setCartError('Please enter a valid quantity of at least 1.');
      return;
    }
    setCartError(null);
    try {
      await addToCart.mutateAsync({ product_id: product.id, quantity });
    } catch (error) {
      setCartError(parseApiError(error).message);
    }
  };

  if (productQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <Skeleton className="aspect-[4/3] w-full rounded-[28px] lg:col-span-7" />
          <div className="space-y-5 lg:col-span-5">
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-10 w-3/4 rounded-lg" />
            <Skeleton className="h-8 w-40 rounded-lg" />
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (productQuery.isError) {
    const parsed = parseApiError(productQuery.error);
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <ErrorState
          title={parsed.isNotFound ? 'Product not found' : 'Unable to load product'}
          message={
            parsed.isNotFound
              ? 'This product may have been archived or does not exist.'
              : parsed.message
          }
          onRetry={parsed.isNotFound ? undefined : () => productQuery.refetch()}
        />
        <div className="mt-6 text-center">
          <Link to="/products" className={buttonStyles({ variant: 'outline', pill: true })}>
            <ArrowLeft className="h-4 w-4" />
            <span>Back to catalog</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="mx-auto max-w-7xl space-y-20 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#86868B]"
      >
        <Link to="/" className="transition-colors hover:text-[#1D1D1F]">
          Store
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to="/products" className="transition-colors hover:text-[#1D1D1F]">
          Catalog
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              to={`/products?category=${category.id}`}
              className="transition-colors hover:text-[#1D1D1F]"
            >
              {getCategoryLabel(category)}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="truncate font-medium text-[#1D1D1F]">{getProductTitle(product)}</span>
      </nav>

      {/* Main Split Stage */}
      <div className="grid gap-12 lg:grid-cols-12">
        {/* Sticky Studio Gallery */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-7 lg:self-start">
          <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[28px] bg-[#F5F5F7] p-10 sm:p-14">
            {activeImage ? (
              <img
                src={activeImage.image_url}
                alt={getProductTitle(product)}
                className={`max-h-full max-w-full object-contain mix-blend-multiply transition-all duration-300 ${
                  product.sku === 'SAM-ZFOLD6-256'
                    ? 'fold-product-image scale-[1.14]'
                    : product.sku === 'APL-MBP14-M4'
                      ? 'scale-[1.4]'
                      : ''
                }`}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center text-[#86868B]">
                <Package className="h-16 w-16 stroke-[1.25] text-[#C5C5CA]" />
                <span className="mt-3 text-[13px]">No product image provided</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {images.map((img) => {
                const isSelected = activeImage?.id === img.id;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageId(img.id)}
                    className={cn(
                      'flex aspect-square items-center justify-center overflow-hidden rounded-[16px] border bg-[#F5F5F7] p-2.5 transition-all duration-150',
                      isSelected
                        ? 'border-[#0071E3] ring-2 ring-[#0071E3]/20'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    )}
                  >
                    <img
                      src={img.image_url}
                      alt={getProductTitle(product)}
                      className={`max-h-full max-w-full object-contain mix-blend-multiply ${
                        product.sku === 'SAM-ZFOLD6-256' ? 'fold-product-image' : ''
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Purchase Details Column */}
        <div className="space-y-7 lg:col-span-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {category && <Badge variant="info">{getCategoryLabel(category)}</Badge>}
              <Badge variant={product.is_active ? 'success' : 'neutral'} dot>
                {product.is_active ? 'Available' : 'Unavailable'}
              </Badge>
            </div>

            <h1 className="text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#1D1D1F] sm:text-[38px]">
              {getProductTitle(product)}
            </h1>

            <div className="flex items-baseline justify-between gap-4 pt-1">
              <MoneyDisplay
                amountInCentimes={product.price}
                className="text-[24px] font-semibold tracking-[-0.02em] text-[#1D1D1F]"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#86868B]">
                SKU {product.sku}
              </span>
            </div>
          </div>

          <p className="text-[15px] leading-[1.65] text-[#424245]">
            {getProductDescription(product)}
          </p>

          {cartError && (
            <Alert variant="error" title="Cart notice">
              {cartError}
            </Alert>
          )}

          {/* Quantity & Add to Cart */}
          <div className="space-y-4 border-t border-black/[0.07] pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-full border border-[#D2D2D7] bg-white px-1">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] disabled:opacity-35"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    setQuantity(Number.isNaN(parsed) ? 1 : Math.max(1, parsed));
                  }}
                  aria-label="Quantity"
                  className="w-12 text-center text-[15px] font-semibold tabular-nums text-[#1D1D1F] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                size="lg"
                variant="secondary"
                pill
                className="flex-1"
                disabled={!product.is_active}
                isLoading={addToCart.isPending}
                onClick={handleAddToCart}
                leftIcon={<ShoppingBag className="h-4 w-4" />}
              >
                Add to Cart
              </Button>
            </div>

            {/* Quiet Assurances */}
            <div className="grid gap-2.5 rounded-[18px] bg-[#F5F5F7] p-4 text-[13px] text-[#6E6E73]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#1D8348]" />
                <span>Real-time inventory availability verified when added and at checkout.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 shrink-0 text-[#0071E3]" />
                <span>City-matched delivery rates calculated transparently before payment.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CreditCard className="h-4 w-4 shrink-0 text-[#1D1D1F]" />
                <span>Protected by Stripe Checkout with idempotent order processing.</span>
              </div>
            </div>
          </div>

          {/* Technical Specifications */}
          {attributes && Object.keys(attributes).length > 0 && (
            <div className="rounded-[20px] border border-black/[0.07] bg-white p-5">
              <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
                Technical Specifications
              </h2>
              <dl className="divide-y divide-black/[0.05] text-[14px]">
                {Object.entries(attributes).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="capitalize text-[#6E6E73]">{key.replace(/_/g, ' ')}</dt>
                    <dd className="text-right font-medium text-[#1D1D1F]">
                      {String(val ?? '-')}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-7 border-t border-black/[0.06] pt-14">
          <div className="flex items-end justify-between">
            <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-[28px]">
              You may also like.
            </h2>
            {category && (
              <Link
                to={`/products?category=${category.id}`}
                className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[#0071E3] hover:text-[#0066CC]"
              >
                <span>More in {getCategoryLabel(category)}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard
                key={related.id}
                product={related}
                category={categoryMap.get(related.category_id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
