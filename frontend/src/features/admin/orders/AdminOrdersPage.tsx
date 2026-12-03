import { useState } from 'react';
import { ChevronRight, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState, MoneyDisplay, OrderStatusBadge, PageHeader } from '@/components/common';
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
import { useOrders } from '@/features/orders/useOrders';
import { formatDateTime } from '@/utils/format';

export function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const ordersQuery = useOrders(page);
  const paginated = ordersQuery.data;
  const orders = paginated?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fulfillment"
        title="Orders Management"
        description="Inspect customer orders, advance fulfillment statuses, and issue Stripe refunds."
      />

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : ordersQuery.isError ? (
        <ErrorState
          title="Could not load orders"
          error={ordersQuery.error}
          onRetry={() => ordersQuery.refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-5 w-5" />}
          title="No orders found"
          description="Customer orders will appear here once placed."
        />
      ) : (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Order</TableHeader>
                <TableHeader>Customer</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>City</TableHeader>
                <TableHeader className="text-right">Total</TableHeader>
                <TableHeader>Created</TableHeader>
                <TableHeader className="text-right">Action</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-[13px] font-medium text-[#1D1D1F]">
                    #{order.id.slice(0, 8)}
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold text-[#1D1D1F]">
                      {order.user
                        ? `${order.user.first_name} ${order.user.last_name}`
                        : order.shipping_full_name}
                    </p>
                    {order.user?.email && (
                      <p className="text-[12px] text-[#6E6E73]">{order.user.email}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-[#424245]">{order.shipping_city}</TableCell>
                  <TableCell className="text-right font-semibold text-[#1D1D1F]">
                    <MoneyDisplay amountInCentimes={order.total_amount} currency={order.currency} />
                  </TableCell>
                  <TableCell className="text-[12px] text-[#6E6E73] tabular-nums">
                    {formatDateTime(order.created_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className={buttonStyles({
                        variant: 'ghost',
                        size: 'sm',
                        pill: true,
                        className: 'text-[#0071E3] hover:bg-[#EFF6FF] hover:text-[#0066CC]',
                      })}
                    >
                      <span>Manage</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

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
