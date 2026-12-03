import { useMemo } from 'react';
import {
  AlertTriangle,
  Boxes,
  ChevronRight,
  FolderTree,
  ShoppingCart,
  Tag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ErrorState, MoneyDisplay, OrderStatusBadge, PageHeader } from '@/components/common';
import {
  Badge,
  buttonStyles,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from '@/components/ui';
import { useCategories } from '@/features/categories/useCategories';
import { useOrders } from '@/features/orders/useOrders';
import { useAdminCoupons, useAdminInventory } from '../useAdminQueries';

const LOW_STOCK_THRESHOLD = 5;

export function AdminDashboardPage() {
  const ordersQuery = useOrders(1);
  const inventoryQuery = useAdminInventory();
  const categoriesQuery = useCategories();
  const couponsQuery = useAdminCoupons();

  const ordersPage = ordersQuery.data;
  const recentOrders = ordersPage?.data ?? [];
  const inventories = inventoryQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const coupons = couponsQuery.data ?? [];

  const lowStockItems = useMemo(
    () =>
      inventories
        .filter((inv) => inv.on_hand - inv.reserved <= LOW_STOCK_THRESHOLD)
        .sort((a, b) => a.on_hand - a.reserved - (b.on_hand - b.reserved)),
    [inventories]
  );

  const stockChartData = useMemo(
    () =>
      inventories.slice(0, 8).map((inv) => ({
        name: (inv.product?.name ?? inv.product_id.slice(0, 6)).slice(0, 14),
        available: Math.max(0, inv.on_hand - inv.reserved),
        reserved: inv.reserved,
      })),
    [inventories]
  );

  const activeProductsCount = inventories.filter((inv) => inv.product?.is_active).length;
  const activeCouponsCount = coupons.filter((c) => c.is_active).length;

  const isLoading =
    ordersQuery.isLoading ||
    inventoryQuery.isLoading ||
    categoriesQuery.isLoading ||
    couponsQuery.isLoading;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Operations"
        title="Admin Overview"
        description="Live store metrics across orders, inventory stock levels, categories, and active promotions."
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-[20px]" />
          ))}
        </div>
      ) : ordersQuery.isError || inventoryQuery.isError ? (
        <ErrorState
          title="Unable to load dashboard metrics"
          error={ordersQuery.error ?? inventoryQuery.error}
          onRetry={() => {
            ordersQuery.refetch();
            inventoryQuery.refetch();
          }}
        />
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-start justify-between p-6">
                <div>
                  <p className="text-[12px] font-medium text-[#6E6E73]">Total Orders</p>
                  <p className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.03em] text-[#1D1D1F] tabular-nums">
                    {ordersPage?.total ?? 0}
                  </p>
                  <p className="mt-2 text-[12px] text-[#86868B]">All time</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0071E3]">
                  <ShoppingCart className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start justify-between p-6">
                <div>
                  <p className="text-[12px] font-medium text-[#6E6E73]">Tracked SKUs</p>
                  <p className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.03em] text-[#1D1D1F] tabular-nums">
                    {inventories.length}
                  </p>
                  <p className="mt-2 text-[12px] text-[#86868B] tabular-nums">
                    {activeProductsCount} active in store
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EBF9F0] text-[#1D8348]">
                  <Boxes className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start justify-between p-6">
                <div>
                  <p className="text-[12px] font-medium text-[#6E6E73]">Low Stock SKUs</p>
                  <p className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.03em] text-[#B25000] tabular-nums">
                    {lowStockItems.length}
                  </p>
                  <p className="mt-2 text-[12px] text-[#86868B]">
                    &le; {LOW_STOCK_THRESHOLD} available units
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF6E6] text-[#B25000]">
                  <AlertTriangle className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start justify-between p-6">
                <div>
                  <p className="text-[12px] font-medium text-[#6E6E73]">Catalog &amp; Promos</p>
                  <p className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.03em] text-[#1D1D1F] tabular-nums">
                    {categories.length}
                    <span className="mx-1 text-[20px] font-normal text-[#C5C5CA]">/</span>
                    {activeCouponsCount}
                  </p>
                  <p className="mt-2 text-[12px] text-[#86868B]">Categories / Active coupons</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F]">
                  {activeCouponsCount > 0 ? (
                    <Tag className="h-5 w-5" />
                  ) : (
                    <FolderTree className="h-5 w-5" />
                  )}
                </span>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Inventory Chart */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Inventory Distribution</CardTitle>
                <CardDescription>
                  Available vs. reserved units across tracked catalog SKUs.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {stockChartData.length === 0 ? (
                  <p className="py-12 text-center text-[14px] text-[#6E6E73]">
                    No inventory records found.
                  </p>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stockChartData} barGap={4}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#E8E8ED"
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 12, fill: '#6E6E73' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 12, fill: '#86868B' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: '#F5F5F7' }}
                          contentStyle={{
                            borderRadius: '14px',
                            border: '1px solid rgba(0,0,0,0.08)',
                            boxShadow: '0 10px 30px -8px rgba(0,0,0,0.12)',
                            fontSize: '13px',
                          }}
                        />
                        <Bar
                          dataKey="available"
                          name="Available"
                          fill="#0071E3"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="reserved"
                          name="Reserved"
                          fill="#FF9500"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Low Inventory Watchlist */}
            <Card className="lg:col-span-5">
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle>Low Inventory</CardTitle>
                  <CardDescription>SKUs with &le; {LOW_STOCK_THRESHOLD} available</CardDescription>
                </div>
                <Link
                  to="/admin/inventory"
                  className={buttonStyles({ variant: 'outline', size: 'sm', pill: true })}
                >
                  Manage
                </Link>
              </CardHeader>
              <CardContent className="divide-y divide-black/[0.05]">
                {lowStockItems.length === 0 ? (
                  <p className="py-10 text-center text-[14px] text-[#6E6E73]">
                    All SKUs currently have healthy stock levels.
                  </p>
                ) : (
                  lowStockItems.slice(0, 6).map((item) => {
                    const available = item.on_hand - item.reserved;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 text-[14px]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[#1D1D1F]">
                            {item.product?.name ?? item.product_id.slice(0, 8)}
                          </p>
                          <p className="text-[12px] text-[#86868B] tabular-nums">
                            On hand: {item.on_hand} &middot; Reserved: {item.reserved}
                          </p>
                        </div>
                        <Badge variant={available <= 0 ? 'danger' : 'warning'} dot>
                          {available} avail
                        </Badge>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>

          {/* Latest Orders Snapshot */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div className="min-w-0">
                <CardTitle>Latest Orders</CardTitle>
                <CardDescription>Most recent customer orders received by the store.</CardDescription>
              </div>
              <Link
                to="/admin/orders"
                className={buttonStyles({ variant: 'outline', size: 'sm', pill: true })}
              >
                View All Orders
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-black/[0.05] px-4 py-2">
              {recentOrders.length === 0 ? (
                <p className="py-8 text-center text-[14px] text-[#6E6E73]">No orders placed yet.</p>
              ) : (
                recentOrders.slice(0, 6).map((order) => (
                  <Link
                    key={order.id}
                    to={`/admin/orders/${order.id}`}
                    className="group flex flex-wrap items-center justify-between gap-3 rounded-[14px] px-3 py-3.5 transition-colors hover:bg-[#F5F5F7]"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-[#1D1D1F]">
                        <span className="font-mono text-[13px] text-[#6E6E73]">
                          #{order.id.slice(0, 8)}
                        </span>{' '}
                        &middot; {order.shipping_full_name}
                      </p>
                      <p className="text-[12px] text-[#6E6E73]">
                        {order.user?.email ?? order.shipping_city}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={order.status} />
                      <MoneyDisplay
                        amountInCentimes={order.total_amount}
                        currency={order.currency}
                        className="text-[14px] font-semibold text-[#1D1D1F]"
                      />
                      <ChevronRight className="h-4 w-4 text-[#C5C5CA] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1D1D1F]" />
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
