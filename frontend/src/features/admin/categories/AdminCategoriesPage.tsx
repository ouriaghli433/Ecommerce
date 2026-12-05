import { useState } from 'react';
import { FolderTree, Pencil, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/app/providers/ToastProvider';
import { ErrorState, PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui';
import { useCategories } from '@/features/categories/useCategories';
import { parseApiError } from '@/services/http/errorParser';
import type { Category } from '@/types';
import { getCategoryDescription, getCategoryLabel } from '@/utils/catalogDisplay';
import { useDeleteCategory } from '../useAdminQueries';
import { CategoryFormModal } from './CategoryFormModal';

export function AdminCategoriesPage() {
  const toast = useToast();
  const categoriesQuery = useCategories();
  const deleteCategory = useDeleteCategory();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const categories = categoriesQuery.data ?? [];

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteCategory.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (error) {
      toast.error(
        'Cannot delete category',
        parseApiError(error).message || 'Ensure no products still belong to this category.'
      );
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Categories"
        description="Organize your storefront collections and visibility."
        actions={
          <Button
            variant="secondary"
            pill
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Create Category
          </Button>
        }
      />

      {categoriesQuery.isLoading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : categoriesQuery.isError ? (
        <ErrorState
          title="Could not load categories"
          error={categoriesQuery.error}
          onRetry={() => categoriesQuery.refetch()}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree className="h-5 w-5" />}
          title="No categories yet"
          description="Create your first category to start organizing products."
        />
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Name</TableHeader>
              <TableHeader>Slug</TableHeader>
              <TableHeader>Description</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader className="text-right">Actions</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-semibold text-[#1D1D1F]">
                  {getCategoryLabel(category)}
                </TableCell>
                <TableCell className="font-mono text-[12px] text-[#6E6E73]">
                  {category.slug}
                </TableCell>
                <TableCell className="max-w-xs truncate text-[13px] text-[#6E6E73]">
                  {getCategoryDescription(category) || '-'}
                </TableCell>
                <TableCell>
                  <Badge variant={category.is_active ? 'success' : 'neutral'} dot>
                    {category.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      pill
                      aria-label={`Edit ${getCategoryLabel(category)}`}
                      onClick={() => {
                        setEditing(category);
                        setModalOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4 text-[#6E6E73]" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      pill
                      aria-label={`Delete ${getCategoryLabel(category)}`}
                      className="text-[#D70015] hover:bg-[#FFF0F0] hover:text-[#D70015]"
                      onClick={() => setDeleting(category)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <CategoryFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingCategory={editing}
      />

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleteCategory.isPending}
        title="Delete Category"
        description={`Delete "${deleting ? getCategoryLabel(deleting) : ''}"? Categories with assigned products cannot be deleted.`}
        confirmLabel="Delete Category"
      />
    </div>
  );
}
