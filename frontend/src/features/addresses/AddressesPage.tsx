import { useState } from 'react';
import { MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useToast } from '@/app/providers/ToastProvider';
import { ErrorState } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  EmptyState,
  Skeleton,
} from '@/components/ui';
import { parseApiError } from '@/services/http/errorParser';
import type { Address } from '@/types';
import { cn } from '@/utils/cn';
import { AddressFormModal } from './AddressFormModal';
import { useAddresses, useDeleteAddress, useUpdateAddress } from './useAddresses';

export function AddressesPage() {
  const toast = useToast();
  const addressesQuery = useAddresses();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [deleting, setDeleting] = useState<Address | null>(null);

  const addresses = addressesQuery.data ?? [];

  const handleSetDefault = async (address: Address) => {
    try {
      await updateAddress.mutateAsync({
        id: address.id,
        payload: { is_default: true },
      });
    } catch (error) {
      toast.error('Update failed', parseApiError(error).message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteAddress.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (error) {
      toast.error('Delete failed', parseApiError(error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            Shipping Addresses
          </h2>
          <p className="mt-0.5 text-[14px] text-[#6E6E73]">
            Manage delivery addresses matched to active shipping zones.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          pill
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          Add Address
        </Button>
      </div>

      {addressesQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-44 w-full rounded-[20px]" />
          <Skeleton className="h-44 w-full rounded-[20px]" />
        </div>
      ) : addressesQuery.isError ? (
        <ErrorState
          title="Could not load addresses"
          error={addressesQuery.error}
          onRetry={() => addressesQuery.refetch()}
        />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-5 w-5" />}
          title="No shipping addresses saved."
          description="Add a shipping address to speed up future checkouts."
          action={
            <Button
              variant="secondary"
              pill
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              Add First Address
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <Card
              key={address.id}
              className={cn(
                'transition-all',
                address.is_default && 'border-[#0071E3]/40 ring-[3px] ring-[#0071E3]/10'
              )}
            >
              <CardContent className="flex h-full flex-col justify-between gap-5 p-6">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[16px] font-semibold text-[#1D1D1F]">{address.full_name}</p>
                    {address.is_default && (
                      <Badge variant="info" dot>
                        Default
                      </Badge>
                    )}
                  </div>
                  <p className="text-[14px] text-[#424245]">{address.address_line}</p>
                  <p className="text-[14px] text-[#6E6E73]">
                    {address.city}
                    {address.postal_code ? `, ${address.postal_code}` : ''} &middot;{' '}
                    {address.country}
                  </p>
                  <p className="pt-0.5 text-[12px] text-[#86868B]">Phone: {address.phone}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-black/[0.06] pt-4">
                  {!address.is_default && (
                    <Button
                      variant="outline"
                      size="sm"
                      pill
                      isLoading={updateAddress.isPending}
                      leftIcon={<Star className="h-3.5 w-3.5" />}
                      onClick={() => handleSetDefault(address)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    pill
                    leftIcon={<Pencil className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEditing(address);
                      setModalOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    pill
                    className="text-[#D70015] hover:bg-[#FFF0F0] hover:text-[#D70015]"
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                    onClick={() => setDeleting(address)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AddressFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingAddress={editing}
      />

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleteAddress.isPending}
        title="Delete Shipping Address"
        description={`Are you sure you want to remove the address for ${deleting?.full_name ?? 'this recipient'}?`}
        confirmLabel="Delete Address"
      />
    </div>
  );
}
