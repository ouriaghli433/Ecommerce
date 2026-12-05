import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image as ImageIcon, Plus, Star, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorState } from '@/components/common';
import { Alert, Badge, Button, ConfirmDialog, Input, Modal, Skeleton } from '@/components/ui';
import { applyLaravelFieldErrors, parseApiError } from '@/services/http/errorParser';
import type { Product, ProductImage } from '@/types';
import { getProductTitle } from '@/utils/catalogDisplay';
import {
  useAddProductImage,
  useDeleteProductImage,
  useProductImages,
  useUpdateProductImage,
} from '../useAdminQueries';

const imageSchema = z.object({
  image_url: z.string().trim().url('Enter a valid image URL (https://...)').max(2048),
  alt_text: z.string().trim().max(255).optional().nullable(),
  display_order: z.coerce.number().int().min(0, 'Must be 0 or greater'),
  is_primary: z.boolean(),
});

type ImageFormValues = z.infer<typeof imageSchema>;

interface ProductImagesModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductImagesModal({ product, onClose }: ProductImagesModalProps) {
  const productId = product?.id ?? '';
  const imagesQuery = useProductImages(product?.id);
  const addImage = useAddProductImage(productId);
  const updateImage = useUpdateProductImage(productId);
  const deleteImage = useDeleteProductImage(productId);

  const [formError, setFormError] = useState<string | null>(null);
  const [deletingImage, setDeletingImage] = useState<ProductImage | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm<ImageFormValues>({
    resolver: zodResolver(imageSchema),
    defaultValues: {
      image_url: '',
      alt_text: '',
      display_order: 0,
      is_primary: false,
    },
  });

  const previewUrl = watch('image_url');

  const onSubmit = async (values: ImageFormValues) => {
    setFormError(null);
    try {
      await addImage.mutateAsync({
        image_url: values.image_url,
        alt_text: values.alt_text?.trim() ? values.alt_text.trim() : null,
        display_order: values.display_order,
        is_primary: values.is_primary,
      });
      reset({
        image_url: '',
        alt_text: '',
        display_order: (imagesQuery.data?.length ?? 0) + 1,
        is_primary: false,
      });
    } catch (error) {
      const parsed = applyLaravelFieldErrors(error, setError);
      setFormError(parsed.message);
    }
  };

  const handleSetPrimary = async (image: ProductImage) => {
    try {
      await updateImage.mutateAsync({
        imageId: image.id,
        payload: { is_primary: true },
      });
    } catch (error) {
      setFormError(parseApiError(error).message);
    }
  };

  const handleDelete = async () => {
    if (!deletingImage) return;
    try {
      await deleteImage.mutateAsync(deletingImage.id);
      setDeletingImage(null);
    } catch (error) {
      setFormError(parseApiError(error).message);
    }
  };

  return (
    <>
      <Modal
        isOpen={Boolean(product)}
        onClose={onClose}
        size="lg"
        title={product ? `Product Images: ${getProductTitle(product)}` : 'Product Images'}
        description="Attach external image URLs, set display order, and choose the primary showcase image."
      >
        <div className="space-y-6">
          {formError && <Alert variant="error">{formError}</Alert>}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 rounded-[18px] bg-[#F5F5F7] p-5"
            noValidate
          >
            <p className="text-[14px] font-semibold text-[#1D1D1F]">Add New Image URL</p>
            <div className="grid gap-3.5 sm:grid-cols-12">
              <div className="sm:col-span-8">
                <Input
                  label="Image URL"
                  placeholder="https://images.unsplash.com/..."
                  error={errors.image_url?.message}
                  {...register('image_url')}
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  label="Display order"
                  type="number"
                  min={0}
                  error={errors.display_order?.message}
                  {...register('display_order')}
                />
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-7">
                <Input
                  label="Alt text (optional)"
                  placeholder="Front studio angle"
                  error={errors.alt_text?.message}
                  {...register('alt_text')}
                />
              </div>
              <div className="flex items-center justify-between gap-2 sm:col-span-5">
                <label className="flex items-center gap-2 text-[14px] text-[#424245]">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-[#D2D2D7] accent-[#0071E3]"
                    {...register('is_primary')}
                  />
                  <span>Primary</span>
                </label>
                <Button
                  type="submit"
                  size="sm"
                  variant="secondary"
                  pill
                  isLoading={addImage.isPending}
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Add Image
                </Button>
              </div>
            </div>

            {previewUrl && previewUrl.startsWith('http') && (
              <div className="flex items-center gap-3 pt-1">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-[12px] bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <span className="text-[12px] text-[#6E6E73]">Live URL preview</span>
              </div>
            )}
          </form>

          {imagesQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <Skeleton className="h-40 rounded-[18px]" />
              <Skeleton className="h-40 rounded-[18px]" />
            </div>
          ) : imagesQuery.isError ? (
            <ErrorState
              title="Could not load product images"
              error={imagesQuery.error}
              onRetry={() => imagesQuery.refetch()}
            />
          ) : (imagesQuery.data ?? []).length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[18px] bg-[#F5F5F7] py-10 text-center text-[14px] text-[#6E6E73]">
              <ImageIcon className="mb-2 h-6 w-6 text-[#86868B]" />
              No images attached to this product yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {(imagesQuery.data ?? []).map((img) => (
                <div
                  key={img.id}
                  className="flex flex-col overflow-hidden rounded-[18px] border border-black/[0.07] bg-white"
                >
                  <div className="relative flex aspect-[4/3] items-center justify-center bg-[#F5F5F7] p-4">
                    <img
                      src={img.image_url}
                      alt={product ? getProductTitle(product) : 'Product image'}
                      className="max-h-full max-w-full object-contain mix-blend-multiply"
                    />
                    {img.is_primary && (
                      <span className="absolute top-2.5 left-2.5">
                        <Badge variant="info" dot>
                          Primary
                        </Badge>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
                    <div className="text-[12px] text-[#6E6E73]">
                      <p className="truncate font-medium text-[#1D1D1F]">
                        {img.alt_text || 'No alt text'}
                      </p>
                      <p className="tabular-nums">Order: {img.display_order}</p>
                    </div>
                    <div className="flex items-center justify-between gap-1 border-t border-black/[0.06] pt-2.5">
                      {!img.is_primary ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          pill
                          isLoading={updateImage.isPending}
                          leftIcon={<Star className="h-3.5 w-3.5" />}
                          onClick={() => handleSetPrimary(img)}
                        >
                          Set Primary
                        </Button>
                      ) : (
                        <span className="text-[12px] font-medium text-[#1D8348]">
                          Default cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeletingImage(img)}
                        aria-label="Delete image"
                        className="rounded-full p-1.5 text-[#86868B] transition-colors hover:bg-[#FFF0F0] hover:text-[#D70015]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingImage)}
        onClose={() => setDeletingImage(null)}
        onConfirm={handleDelete}
        isLoading={deleteImage.isPending}
        title="Delete Product Image"
        description="Are you sure you want to remove this image URL from the product?"
        confirmLabel="Delete Image"
      />
    </>
  );
}
