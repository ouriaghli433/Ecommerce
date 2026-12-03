import { ArrowRight, Lock, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState, MoneyDisplay, PageHeader } from '@/components/common';
import {
  Alert,
  buttonStyles,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
} from '@/components/ui';
import { getUserRole, useAuthStore } from '@/store/authStore';
import { CartLineItem } from './CartLineItem';
import { useCart, useRemoveCartLine, useUpdateCartLine } from './useCart';

export function CartPage() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const role = getUserRole(user);

  const { cartLines, itemCount, subtotal, isLoading, isError, error, refetch } = useCart(true);
  const updateLine = useUpdateCartLine();
  const removeLine = useRemoveCartLine();

  const isMutating = updateLine.isPending || removeLine.isPending;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 pb-20 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Bag"
        title="Review your bag."
        description={
          itemCount > 0
            ? `${itemCount} ${itemCount === 1 ? 'item' : 'items'} ready for checkout.`
            : 'Review items in your shopping bag.'
        }
      />

      {isLoading ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-32 w-full rounded-[20px]" />
            <Skeleton className="h-32 w-full rounded-[20px]" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full rounded-[24px]" />
          </div>
        </div>
      ) : isError ? (
        <ErrorState title="Could not load cart" error={error} onRetry={() => refetch()} />
      ) : cartLines.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title="Your bag is empty."
          description="Browse the catalog to add products to your bag."
          action={
            <Link to="/products" className={buttonStyles({ variant: 'secondary', pill: true })}>
              Continue Shopping
            </Link>
          }
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Card>
              <CardContent className="divide-y divide-black/[0.06] px-6 py-2">
                {cartLines.map((line) => (
                  <CartLineItem
                    key={line.id}
                    line={line}
                    isUpdating={isMutating}
                    onUpdateQuantity={(cartLineId, quantity) =>
                      updateLine.mutate({ cartLineId, quantity })
                    }
                    onRemove={(cartLineId) => removeLine.mutate(cartLineId)}
                  />
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-4">
            <Card surface="tinted" className="sticky top-20 p-2">
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2.5 text-[14px]">
                  <div className="flex items-center justify-between text-[#6E6E73]">
                    <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                    <MoneyDisplay
                      amountInCentimes={subtotal}
                      className="font-medium text-[#1D1D1F]"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[#6E6E73]">
                    <span>Shipping &amp; Discounts</span>
                    <span className="text-[13px] text-[#86868B]">Calculated at checkout</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-black/[0.08] pt-4">
                  <span className="text-[16px] font-semibold text-[#1D1D1F]">Estimated Total</span>
                  <MoneyDisplay
                    amountInCentimes={subtotal}
                    className="text-[20px] font-semibold text-[#1D1D1F]"
                  />
                </div>

                {!token ? (
                  <div className="space-y-3 pt-2">
                    <Alert variant="info">
                      Sign in or register to proceed. Your guest bag will transfer automatically.
                    </Alert>
                    <Link
                      to="/login"
                      state={{ from: '/checkout' }}
                      className={buttonStyles({
                        variant: 'secondary',
                        size: 'lg',
                        pill: true,
                        className: 'w-full',
                      })}
                    >
                      <span>Sign in to Checkout</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : role === 'admin' ? (
                  <Alert variant="warning">
                    Checkout is restricted to customer accounts.
                  </Alert>
                ) : (
                  <div className="space-y-3 pt-2">
                    <Link
                      to="/checkout"
                      className={buttonStyles({
                        variant: 'secondary',
                        size: 'lg',
                        pill: true,
                        className: 'w-full',
                      })}
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <p className="flex items-center justify-center gap-1.5 text-[12px] text-[#86868B]">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Encrypted checkout via Stripe</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
