import { useMemo } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ErrorState, PageHeader } from '@/components/common';
import { Button, EmptyState, Input, Pagination, ProductCardSkeleton, Select } from '@/components/ui';
import { useActiveCategories, useCategoryMap } from '@/features/categories/useCategories';
import { cn } from '@/utils/cn';
import { getCategoryLabel } from '@/utils/catalogDisplay';
import { ProductCard } from './ProductCard';
import { useProducts } from './useProducts';

type SortOption = 'latest' | 'price_asc' | 'price_desc' | 'name_asc';
const PAGE_SIZE = 12;

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryText = searchParams.get('q') ?? '';
  const selectedCategory = searchParams.get('category') ?? '';
  const sortBy = (searchParams.get('sort') as SortOption | null) ?? 'latest';
  const currentPage = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1);

  const productsQuery = useProducts();
  const categoriesQuery = useActiveCategories();
  const categoryMap = useCategoryMap();

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredAndSorted = useMemo(() => {
    const all = productsQuery.data ?? [];
    const normalizedQuery = queryText.trim().toLowerCase();

    const filtered = all.filter((product) => {
      if (selectedCategory && product.category_id !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery) ||
        (product.description ?? '').toLowerCase().includes(normalizedQuery)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'latest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });
  }, [productsQuery.data, queryText, selectedCategory, sortBy]);

  const totalItems = filteredAndSorted.length;
  const lastPage = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, lastPage);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const activeCategoryName = selectedCategory
    ? getCategoryLabel(categoryMap.get(selectedCategory))
    : null;
  const hasActiveFilters = Boolean(queryText || selectedCategory || sortBy !== 'latest');

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Catalog"
        title={activeCategoryName ?? 'All Products'}
        description="Explore active store products with instant search, category filtering, and live inventory verification."
        actions={
          hasActiveFilters ? (
            <Button
              variant="outline"
              size="sm"
              pill
              onClick={resetFilters}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Reset filters
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Category Filter Sidebar */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="rounded-[24px] bg-[#F5F5F7] p-5 lg:sticky lg:top-20">
            <div className="mb-3.5 flex items-center gap-2 text-[13px] font-semibold text-[#1D1D1F]">
              <SlidersHorizontal className="h-4 w-4 text-[#0071E3]" />
              <span>Categories</span>
            </div>
            <div className="flex flex-wrap gap-1.5 lg:flex-col">
              <button
                type="button"
                onClick={() => updateParam('category', '')}
                className={cn(
                  'rounded-full px-3.5 py-2 text-left text-[13px] transition-all duration-150',
                  selectedCategory === ''
                    ? 'bg-[#1D1D1F] font-medium text-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                    : 'text-[#424245] hover:bg-white hover:text-[#1D1D1F]'
                )}
              >
                All Categories
              </button>
              {categoriesQuery.data.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => updateParam('category', category.id)}
                  className={cn(
                    'rounded-full px-3.5 py-2 text-left text-[13px] transition-all duration-150',
                    selectedCategory === category.id
                      ? 'bg-[#1D1D1F] font-medium text-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                      : 'text-[#424245] hover:bg-white hover:text-[#1D1D1F]'
                  )}
                >
                  {getCategoryLabel(category)}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Grid */}
        <div className="space-y-6 lg:col-span-9">
          {/* Search & Sort Bar */}
          <div className="flex flex-col gap-3 rounded-[20px] bg-[#F5F5F7] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <Input
                type="search"
                value={queryText}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder="Search by name, SKU, description..."
                aria-label="Filter catalog products"
                leftElement={<Search className="h-4 w-4" />}
                fieldSize="sm"
                surface="elevated"
              />
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="shrink-0 text-[13px] font-medium text-[#6E6E73] tabular-nums">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
              <div className="w-48">
                <Select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  fieldSize="sm"
                  surface="elevated"
                  options={[
                    { value: 'latest', label: 'Newest arrivals' },
                    { value: 'price_asc', label: 'Price: Low to High' },
                    { value: 'price_desc', label: 'Price: High to Low' },
                    { value: 'name_asc', label: 'Name: A to Z' },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Active Filter Pills */}
          {(queryText || activeCategoryName) && (
            <div className="flex flex-wrap items-center gap-2">
              {activeCategoryName && (
                <button
                  type="button"
                  onClick={() => updateParam('category', '')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-[12px] font-medium text-[#0066CC] transition-colors hover:bg-[#0071E3]/15"
                >
                  <span>Category: {activeCategoryName}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {queryText && (
                <button
                  type="button"
                  onClick={() => updateParam('q', '')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1 text-[12px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#EBEBF0]"
                >
                  <span>Search: &ldquo;{queryText}&rdquo;</span>
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {productsQuery.isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : productsQuery.isError ? (
            <ErrorState
              title="Failed to load catalog"
              error={productsQuery.error}
              onRetry={() => productsQuery.refetch()}
            />
          ) : paginatedProducts.length === 0 ? (
            <EmptyState
              title="No matching products"
              description="Try adjusting your search query or clearing your category filter."
              action={
                hasActiveFilters ? (
                  <Button variant="outline" pill onClick={resetFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    category={categoryMap.get(product.category_id)}
                  />
                ))}
              </div>
              <Pagination
                currentPage={safePage}
                lastPage={lastPage}
                total={totalItems}
                onPageChange={(page) => updateParam('page', String(page))}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
