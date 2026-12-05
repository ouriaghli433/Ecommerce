import { useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CreditCard,
  Headphones,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState, MoneyDisplay } from '@/components/common';
import { buttonStyles, EmptyState, ProductCardSkeleton, Skeleton } from '@/components/ui';
import { useActiveCategories, useCategoryMap } from '@/features/categories/useCategories';
import type { Category, Product } from '@/types';
import { getPrimaryProductImage } from '@/utils/product';
import {
  getCategoryLabel,
  getEnglishAttributes,
  getProductDescription,
  getProductTitle,
} from '@/utils/catalogDisplay';
import { ProductCard } from './ProductCard';
import { useProducts } from './useProducts';

const featuredProductSkus = [
  'UNO-IP18PROMAX',
  'UNO-MBA13-M5',
  'UNO-IPAD-A16-2025',
  'UNO-AWS12-GPS',
  'UNO-AIRPODS-5',
  'APL-IP16PM-256',
  'SAM-S25U-256',
  'VER-IP17PM',
  'VER-IP17PRO',
  'VER-IP17',
  'VER-MACNEO',
] as const;

function findCategoryBySlugOrName(categories: Category[], slug: string): Category | undefined {
  return categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
}

function pickCategoryShowcaseProduct(
  products: Product[],
  categoryId: string | undefined,
  preferredSku?: string
): Product | undefined {
  if (!categoryId) return undefined;
  const inCat = products.filter((p) => p.category_id === categoryId);
  if (preferredSku) {
    const match = inCat.find((p) => p.sku === preferredSku);
    if (match) return match;
  }
  return inCat.find((p) => (p.images?.length ?? 0) > 0) ?? inCat[0];
}

export function HomePage() {
  const popularCarouselRef = useRef<HTMLDivElement>(null);
  const productsQuery = useProducts();
  const categoriesQuery = useActiveCategories();
  const categoryMap = useCategoryMap();

  const products = productsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category_id, (counts.get(product.category_id) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  // Hero showcase item from live catalog
  const heroPrimaryProduct =
    products.find((p) => p.sku === 'UNO-IP17PRO-ORANGE') ??
    products.find((p) => p.sku === 'UNO-IP17') ??
    products.find((p) => p.sku === 'UNO-IP18PROMAX') ??
    products.find((p) => p.sku === 'UNO-MBA15-M5') ??
    products.find((p) => p.sku === 'VER-IP17PRO') ??
    products.find((p) => (p.images?.length ?? 0) > 0) ??
    products[0];
  const heroPrimaryImg = getPrimaryProductImage(heroPrimaryProduct);

  // Flagship spotlight product (prefer a distinct high-tier device with image)
  const spotlightProduct = useMemo(() => {
    const withImages = products.filter(
      (p) => (p.images?.length ?? 0) > 0 && p.id !== heroPrimaryProduct?.id
    );
    if (withImages.length === 0) return heroPrimaryProduct ?? null;
    return [...withImages].sort((a, b) => b.price - a.price)[0] ?? null;
  }, [products, heroPrimaryProduct]);

  const spotlightImg = getPrimaryProductImage(spotlightProduct);
  const spotlightAttrs = useMemo(
    () => getEnglishAttributes(spotlightProduct?.attributes ?? null),
    [spotlightProduct]
  );

  // 4-Card Architectural Category Showcase
  const primaryCat = findCategoryBySlugOrName(categories, 'iphone') ?? categories[0];
  const secondCat = findCategoryBySlugOrName(categories, 'mac') ?? categories[1];
  const thirdCat = findCategoryBySlugOrName(categories, 'airpods-audio') ?? categories[2];
  const fourthCat = findCategoryBySlugOrName(categories, 'accessoires') ?? categories[3];

  const featuredCatIds = new Set(
    [primaryCat?.id, secondCat?.id, thirdCat?.id, fourthCat?.id].filter(Boolean)
  );
  const secondaryCategories = categories.filter((c) => !featuredCatIds.has(c.id));

  const primaryShowcaseProduct = pickCategoryShowcaseProduct(
    products,
    primaryCat?.id,
    'UNO-IP18PROMAX'
  );
  const primaryPreview = getPrimaryProductImage(primaryShowcaseProduct);
  const secondPreview = getPrimaryProductImage(
    pickCategoryShowcaseProduct(products, secondCat?.id, 'UNO-MBA13-M5')
  );
  const thirdPreview = getPrimaryProductImage(
    pickCategoryShowcaseProduct(products, thirdCat?.id, 'UNO-AIRPODS-5')
  );
  const fourthPreview = getPrimaryProductImage(
    pickCategoryShowcaseProduct(products, fourthCat?.id, 'APL-CHRG-20W')
  );

  const featuredProducts = useMemo(() => {
    const productsBySku = new Map(products.map((product) => [product.sku, product]));
    const selected = featuredProductSkus
      .map((sku) => productsBySku.get(sku))
      .filter((product): product is Product => product !== undefined);
    return selected.length > 0
      ? selected
      : [...products]
          .filter((product) => (product.images?.length ?? 0) > 0)
          .sort((a, b) => b.price - a.price)
          .slice(0, 8);
  }, [products]);

  // Latest arrivals
  const latestProducts = useMemo(() => {
    const featuredIds = new Set(featuredProducts.map((product) => product.id));
    const sorted = [...products].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    const nonFeatured = sorted.filter((product) => !featuredIds.has(product.id));
    return (nonFeatured.length >= 4 ? nonFeatured : sorted).slice(0, 8);
  }, [products, featuredProducts]);

  return (
    <div className="mx-auto max-w-7xl space-y-20 px-4 pt-6 pb-24 sm:px-6 lg:px-8">
      {/* Editorial Hero Stage */}
      <section className="relative overflow-hidden rounded-[32px] bg-[#111113] px-6 py-14 text-white sm:px-12 lg:px-16 lg:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_35%,rgba(75,99,255,0.3),transparent_26%),radial-gradient(circle_at_18%_92%,rgba(232,134,67,0.18),transparent_28%)]" />
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="relative z-10 space-y-6 lg:col-span-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/50">
              The edit / 2026
            </p>
            <h1 className="max-w-xl text-[42px] font-semibold leading-[1.02] tracking-[-0.045em] text-white sm:text-[56px] lg:text-[68px]">
              Technology, chosen well.
            </h1>
            <p className="max-w-md text-[16px] leading-[1.6] text-white/65 sm:text-[18px]">
              A considered collection of devices selected for performance, longevity, and delight.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-[#111113] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/90"
              >
                Browse Catalog
              </Link>
              <Link
                to="/products?sort=latest"
                className="group inline-flex items-center gap-1 px-2 py-2 text-[15px] font-medium text-white/80 transition-colors hover:text-white"
              >
                <span>New Arrivals</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="relative flex min-h-[280px] flex-col items-center justify-center lg:col-span-6 lg:min-h-[380px]">
            {productsQuery.isLoading ? (
              <Skeleton className="h-80 w-full rounded-[28px]" />
            ) : heroPrimaryProduct && heroPrimaryImg ? (
              <Link
                to={`/products/${heroPrimaryProduct.id}`}
                className="group relative flex w-full max-w-[500px] items-center justify-center rounded-[28px] bg-white/[0.97] p-4 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)] ring-1 ring-white/15 transition-all duration-300 hover:-translate-y-1 sm:p-5"
              >
                <div className="flex h-[330px] w-full items-center justify-center overflow-hidden rounded-[20px] sm:h-[400px]">
                  <img
                    src={heroPrimaryImg.image_url}
                    alt={heroPrimaryImg.alt_text ?? getProductTitle(heroPrimaryProduct)}
                    className={`h-full w-full object-contain transition-transform duration-700 ease-out ${
                      heroPrimaryProduct.sku === 'VER-IP17PRO'
                        ? 'scale-100 group-hover:scale-[1.04]'
                        : 'scale-110 group-hover:scale-[1.16]'
                    }`}
                  />
                </div>
              </Link>
            ) : (
              <div className="flex h-64 w-64 items-center justify-center rounded-[28px] bg-white/10 text-white/35">
                <Package className="h-16 w-16 stroke-[1.25]" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Architectural Category Showcase */}
      <section className="space-y-7">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
              Collections
            </p>
            <h2 className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-[34px]">
              Find yours.
            </h2>
          </div>
          <Link
            to="/products"
            className="group inline-flex items-center gap-1 text-[14px] font-medium text-[#0071E3] transition-colors hover:text-[#0066CC]"
          >
            <span>All categories</span>
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {categoriesQuery.isLoading ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Skeleton className="h-[360px] rounded-[28px] lg:col-span-4" />
            <Skeleton className="h-[360px] rounded-[28px] lg:col-span-4" />
            <Skeleton className="h-[360px] rounded-[28px] lg:col-span-4" />
          </div>
        ) : categoriesQuery.isError ? (
          <ErrorState
            title="Could not load categories"
            error={categoriesQuery.error}
            onRetry={() => categoriesQuery.refetch()}
          />
        ) : categories.length === 0 ? (
          <EmptyState
            title="No active categories"
            description="Categories published by an administrator will appear here."
          />
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Flagship Dark Matte Pro Card */}
              {primaryCat && (
                <Link
                  to={`/products?category=${primaryCat.id}`}
                  className="group relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#1D1D1F] p-7 text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_48px_-14px_rgba(0,0,0,0.3)] lg:col-span-4 lg:min-h-[380px]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/50">
                        Featured
                      </p>
                      <h3 className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-white">
                        {getCategoryLabel(primaryCat)}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-white/60 tabular-nums">
                        {categoryCounts.get(primaryCat.id) ?? 0} products
                      </p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 group-hover:bg-white group-hover:text-[#1D1D1F]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="mt-6 flex flex-1 items-center justify-center overflow-hidden">
                    {primaryPreview ? (
                      <div className="flex h-52 w-52 items-center justify-center overflow-hidden rounded-[24px] bg-white/[0.96] p-4 shadow-[0_12px_32px_rgba(0,0,0,0.28)] transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                        <img
                          src={primaryPreview.image_url}
                          alt={getCategoryLabel(primaryCat)}
                          className={`max-h-full max-w-full object-contain mix-blend-multiply ${
                            primaryShowcaseProduct?.sku === 'APL-IP16-128' ? 'scale-[1.8]' : ''
                          }`}
                        />
                      </div>
                    ) : (
                      <Package className="h-16 w-16 text-white/25 stroke-[1.25]" />
                    )}
                  </div>
                </Link>
              )}

              {/* Second Studio Silver Card */}
              {secondCat && (
                <Link
                  to={`/products?category=${secondCat.id}`}
                  className="group relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#F5F5F7] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EFEFF2] hover:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.08)] lg:col-span-4 lg:min-h-[380px]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#86868B]">
                        Collection
                      </p>
                      <h3 className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                        {getCategoryLabel(secondCat)}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-[#6E6E73] tabular-nums">
                        {categoryCounts.get(secondCat.id) ?? 0} products
                      </p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition-all duration-200 group-hover:bg-[#0071E3] group-hover:text-white">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="mt-6 flex flex-1 items-center justify-center overflow-hidden">
                    {secondPreview ? (
                      <img
                        src={secondPreview.image_url}
                        alt={getCategoryLabel(secondCat)}
                        className="max-h-56 w-auto object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      />
                    ) : (
                      <Package className="h-16 w-16 text-[#C5C5CA] stroke-[1.25]" />
                    )}
                  </div>
                </Link>
              )}

              {/* Right Stacked Studio Cards */}
              <div className="grid gap-5 lg:col-span-4">
                {thirdCat && (
                  <Link
                    to={`/products?category=${thirdCat.id}`}
                    className="group flex items-center justify-between gap-4 overflow-hidden rounded-[28px] bg-[#F5F5F7] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EFEFF2] hover:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.08)]"
                  >
                    <div className="space-y-1.5">
                      <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                        {getCategoryLabel(thirdCat)}
                      </h3>
                      <p className="text-[13px] text-[#6E6E73] tabular-nums">
                        {categoryCounts.get(thirdCat.id) ?? 0} items
                      </p>
                      <span className="mt-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition-all duration-200 group-hover:bg-[#0071E3] group-hover:text-white">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    {thirdPreview && (
                      <img
                        src={thirdPreview.image_url}
                        alt={getCategoryLabel(thirdCat)}
                        className="h-28 w-28 shrink-0 object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    )}
                  </Link>
                )}

                {fourthCat && (
                  <Link
                    to={`/products?category=${fourthCat.id}`}
                    className="group flex items-center justify-between gap-4 overflow-hidden rounded-[28px] bg-[#F5F5F7] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EFEFF2] hover:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.08)]"
                  >
                    <div className="space-y-1.5">
                      <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                        {getCategoryLabel(fourthCat)}
                      </h3>
                      <p className="text-[13px] text-[#6E6E73] tabular-nums">
                        {categoryCounts.get(fourthCat.id) ?? 0} items
                      </p>
                      <span className="mt-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition-all duration-200 group-hover:bg-[#0071E3] group-hover:text-white">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    {fourthPreview && (
                      <img
                        src={fourthPreview.image_url}
                        alt={getCategoryLabel(fourthCat)}
                        className="h-28 w-28 shrink-0 object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    )}
                  </Link>
                )}
              </div>
            </div>

            {/* Secondary Categories Strip */}
            {secondaryCategories.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {secondaryCategories.map((cat) => {
                  const preview = getPrimaryProductImage(
                    pickCategoryShowcaseProduct(products, cat.id)
                  );
                  return (
                    <Link
                      key={cat.id}
                      to={`/products?category=${cat.id}`}
                      className="group flex items-center justify-between gap-4 rounded-[20px] bg-[#F5F5F7] px-5 py-4 transition-all duration-200 hover:bg-[#EFEFF2]"
                    >
                      <div className="min-w-0">
                        <h3 className="truncate text-[15px] font-semibold text-[#1D1D1F] transition-colors group-hover:text-[#0071E3]">
                          {getCategoryLabel(cat)}
                        </h3>
                        <p className="text-[12px] text-[#6E6E73] tabular-nums">
                          {categoryCounts.get(cat.id) ?? 0} products
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {preview && (
                          <img
                            src={preview.image_url}
                            alt={getCategoryLabel(cat)}
                            className="h-12 w-12 object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#6E6E73] shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-colors group-hover:text-[#1D1D1F]">
                          <ChevronRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      {/* Featured products */}
      <section className="space-y-7">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
              Curated picks
            </p>
            <h2 className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-[34px]">
              Discover your next favorite.
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Scroll featured products left"
              onClick={() => popularCarouselRef.current?.scrollBy({ left: -360, behavior: 'smooth' })}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] transition-colors hover:bg-[#EBEBF0]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Scroll featured products right"
              onClick={() => popularCarouselRef.current?.scrollBy({ left: 360, behavior: 'smooth' })}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] transition-colors hover:bg-[#EBEBF0]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {productsQuery.isLoading ? (
          <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="w-[84%] shrink-0 sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]"
              >
                <ProductCardSkeleton />
              </div>
            ))}
          </div>
        ) : productsQuery.isError ? (
          <ErrorState
            title="Could not load products"
            error={productsQuery.error}
            onRetry={() => productsQuery.refetch()}
          />
        ) : featuredProducts.length === 0 ? (
          <EmptyState
            title="No featured products"
            description="Featured products will appear here when available."
          />
        ) : (
          <div
            ref={popularCarouselRef}
            role="region"
            aria-label="Featured products"
            className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
          >
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="w-[84%] shrink-0 snap-start sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]"
              >
                <ProductCard
                  product={product}
                  category={categoryMap.get(product.category_id)}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Live Flagship Spotlight Band */}
      {spotlightProduct && spotlightImg && (
        <section className="overflow-hidden rounded-[32px] bg-[#1D1D1F] px-6 py-12 text-white sm:px-12 lg:px-16 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/50">
                {getCategoryLabel(categoryMap.get(spotlightProduct.category_id)) || 'Spotlight'}
              </p>
              <h2 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[42px]">
                {getProductTitle(spotlightProduct)}
              </h2>
              <p className="max-w-md text-[15px] leading-relaxed text-white/70">
                {getProductDescription(spotlightProduct)}
              </p>
              {spotlightAttrs && Object.keys(spotlightAttrs).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(spotlightAttrs)
                    .slice(0, 4)
                    .map(([key, value]) => (
                      <span
                        key={key}
                        className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[12px] text-white/85"
                      >
                        <span className="capitalize text-white/50">{key.replace(/_/g, ' ')}:</span>{' '}
                        {String(value)}
                      </span>
                    ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <Link
                  to={`/products/${spotlightProduct.id}`}
                  className={buttonStyles({ variant: 'secondary', size: 'lg', pill: true })}
                >
                  View Details
                </Link>
                <MoneyDisplay
                  amountInCentimes={spotlightProduct.price}
                  className="text-[18px] font-semibold text-white/90"
                />
              </div>
            </div>

            <div className="flex items-center justify-center lg:col-span-6">
              <Link
                to={`/products/${spotlightProduct.id}`}
                className="group flex h-72 w-full max-w-md items-center justify-center rounded-[28px] bg-white p-8 transition-transform duration-500 ease-out hover:scale-[1.02]"
              >
                <img
                  src={spotlightImg.image_url}
                  alt={getProductTitle(spotlightProduct)}
                  className={`max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105 ${
                    spotlightProduct.sku === 'SAM-ZFOLD6-256'
                      ? 'fold-product-image scale-[1.14]'
                      : ''
                  }`}
                />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Latest Arrivals */}
      {latestProducts.length > 0 && (
        <section className="space-y-7">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
                Just Added
              </p>
              <h2 className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-[34px]">
                Latest arrivals.
              </h2>
            </div>
            <Link
              to="/products?sort=latest"
              className="group inline-flex items-center gap-1 text-[14px] font-medium text-[#0071E3] transition-colors hover:text-[#0066CC]"
            >
              <span>Explore all ({products.length})</span>
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {latestProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                category={categoryMap.get(product.category_id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Apple-style Trust & Service Strip */}
      <section className="rounded-[32px] bg-[#F5F5F7] p-8 sm:p-12">
        <div className="flex flex-col justify-between gap-6 border-b border-black/[0.07] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
              The Store Difference
            </p>
            <h2 className="mt-1.5 max-w-xl text-[26px] font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-[32px]">
              Calm, transparent, and effortless shopping.
            </h2>
          </div>
          <Link
            to="/products"
            className={buttonStyles({ variant: 'primary', size: 'md', pill: true })}
          >
            Explore Full Catalog
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 rounded-[20px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[15px] font-semibold text-[#1D1D1F]">Verified Stock Locks</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6E6E73]">
                Inventory is reserved atomically for 30 minutes the moment you place an order.
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-[20px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F]">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[15px] font-semibold text-[#1D1D1F]">City-Exact Shipping</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6E6E73]">
                Delivery rates match your destination city transparently before you pay.
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-[20px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F]">
              <CreditCard className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[15px] font-semibold text-[#1D1D1F]">Stripe Checkout</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6E6E73]">
                Idempotent payment sessions with webhook-verified confirmation.
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-[20px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0071E3]">
              <Headphones className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[15px] font-semibold text-[#1D1D1F]">Track Every Order</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6E6E73]">
                Follow live payment confirmation and delivery status.{' '}
                <Link
                  to="/account/orders"
                  className="inline-flex items-center gap-0.5 font-medium text-[#0071E3] hover:underline"
                >
                  <span>View orders</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
