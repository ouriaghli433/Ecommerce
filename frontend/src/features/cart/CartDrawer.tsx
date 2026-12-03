import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MoneyDisplay } from '@/components/common';
import { Alert, Button, Drawer, EmptyState, Skeleton } from '@/components/ui';
import { getUserRole, useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { CartLineItem } from './CartLineItem';
import { useCart, useRemoveCartLine, useUpdateCartLine } from './useCart';

export function CartDrawer() {
  const navigate = useNavigate();
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const role = getUserRole(user);

  const { cartLines, itemCount, subtotal, isLoading } = useCart(isOpen);
  const updateLine = useUpdateCartLine();
  const removeLine = useRemoveCartLine();

  const isMutating = updateLine.isPending || removeLine.isPending;

  const goTo = (path: string) => {
    closeDrawer();
    navigate(path);
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeDrawer}
      title={`Bag (${itemCount})`}
      footer={
        cartLines.length > 0 ? (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[14px] text-[#6E6E73]">Subtotal</span>
              <MoneyDisplay
                amountInCentimes={subtotal}
                className="text-[17px] font-semibold text-[#1D1D1F]"
              />
            </div>
            <p className="text-[12px] text-[#86868B]">
              Shipping rates and promo discounts are calculated at checkout.
            </p>
            {role === 'admin' ? (
              <Alert variant="warning">
                Admin accounts cannot place customer orders. Switch to a customer account to check out.
              </Alert>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Button variant="outline" pill onClick={() => goTo('/cart')}>
                  Review Bag
                </Button>
                <Button
                  variant="secondary"
                  pill
                  onClick={() => goTo(token ? '/checkout' : '/login')}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  {token ? 'Checkout' : 'Sign in'}
                </Button>
              </div>
            )}
          </div>
        ) : undefined
      }
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full rounded-[16px]" />
          <Skeleton className="h-24 w-full rounded-[16px]" />
        </div>
      ) : cartLines.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title="Your bag is empty."
          description="Explore the catalog and add products to get started."
          action={
            <Button variant="secondary" pill onClick={() => goTo('/products')}>
              Browse Catalog
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-black/[0.06]">
          {cartLines.map((line) => (
            <CartLineItem
              key={line.id}
              line={line}
              isUpdating={isMutating}
              onNavigate={closeDrawer}
              onUpdateQuantity={(cartLineId, quantity) =>
                updateLine.mutate({ cartLineId, quantity })
              }
              onRemove={(cartLineId) => removeLine.mutate(cartLineId)}
            />
          ))}
        </div>
      )}
    </Drawer>
  );
}
