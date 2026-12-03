import { useState } from 'react';
import { ChevronRight, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState, MoneyDisplay, OrderStatusBadge } from '@/components/common';
import {
  buttonStyles,
  EmptyState,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui';
import { formatDateTime } from '@/utils/format';
import { useOrders } from './useOrders';

export function OrdersPage() {
  const [page, setPage] = useState(1);
  const ordersQuery = useOrders(page);
  const paginated = ordersQuery.data;
  const orders = paginated?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
          Order History
        </h2>
        <p className="mt-0.5 text-[14px] text-[#6E6E73]">
          View placed orders and live webhook-confirmed payment statuses.
        </p>
      </div>

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : ordersQuery.isError ? (
        <ErrorState
          title="Could not load orders"
          error={ordersQuery.error}
          onRetry={() => ordersQuery.refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title="No orders yet."
          description="Once you place an order, you can track its payment and delivery status here."
          action={
            <Link to="/products" className={buttonStyles({ variant: 'secondary', pill: true })}>
              Browse Products
            </Link>
          }
        />
      ) : (
        <>
          {/* Mobile stacked cards */}
          <div className="space-y-3 sm:hidden">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/account/orders/${order.id}`}
                className="block rounded-[20px] border border-black/[0.07] bg-white p-4 transition-colors hover:bg-[#F5F5F7]/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-semibold text-[#1D1D1F]">
                    #{order.id.slice(0, 8)}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="mt-2 text-[13px] text-[#6E6E73]">
                  {order.shipping_city}, {order.shipping_country}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-3">
                  <span className="text-[12px] text-[#86868B]">
                    {formatDateTime(order.created_at)}
                  </span>
                  <MoneyDisplay
                    amountInCentimes={order.total_amount}
                    currency={order.currency}
                    className="text-[15px] font-semibold text-[#1D1D1F]"
                  />
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden sm:block">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Order</TableHeader>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Destination</TableHeader>
                  <TableHeader className="text-right">Total</TableHeader>
                  <TableHeader className="text-right">Action</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-[13px] font-medium text-[#1D1D1F]">
                      #{order.id.slice(0, 8)}
                    </TableCell>
                    <TableCell className="text-[13px] text-[#6E6E73] tabular-nums">
                      {formatDateTime(order.created_at)}
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-[14px] text-[#424245]">
                      {order.shipping_city}, {order.shipping_country}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-[#1D1D1F]">
                      <MoneyDisplay
                        amountInCentimes={order.total_amount}
                        currency={order.currency}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        to={`/account/orders/${order.id}`}
                        className={buttonStyles({
                          variant: 'ghost',
                          size: 'sm',
                          pill: true,
                          className: 'text-[#0071E3] hover:bg-[#EFF6FF] hover:text-[#0066CC]',
                        })}
                      >
                        <span>Details</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {paginated && (
            <Pagination
              currentPage={paginated.current_page}
              lastPage={paginated.last_page}
              total={paginated.total}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
