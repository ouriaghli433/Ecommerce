import { Link } from 'react-router-dom';
import { VeranLogo } from '@/components/brand/VeranLogo';
import { useActiveCategories } from '@/features/categories/useCategories';
import { getCategoryLabel } from '@/utils/catalogDisplay';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'VERAN';

export function Footer() {
  const { data: categories } = useActiveCategories();

  return (
    <footer className="mt-auto border-t border-black/[0.06] bg-[#F5F5F7]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3.5">
            <Link
              to="/"
              aria-label={`${APP_NAME} Home`}
              className="inline-flex items-center text-[#1D1D1F] transition-opacity hover:opacity-75"
            >
              <VeranLogo variant="lockup" size="md" />
            </Link>
            <p className="max-w-xs text-[13px] leading-relaxed text-[#6E6E73]">
              Thoughtfully curated products backed by real-time stock reservations, city-exact delivery, and Stripe-verified checkout.
            </p>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold tracking-[-0.005em] text-[#1D1D1F]">
              Shop
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#6E6E73]">
              <li>
                <Link to="/products" className="transition-colors hover:text-[#1D1D1F]">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?sort=latest" className="transition-colors hover:text-[#1D1D1F]">
                  New Arrivals
                </Link>
              </li>
              {categories.slice(0, 4).map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/products?category=${category.id}`}
                    className="transition-colors hover:text-[#1D1D1F]"
                  >
                    {getCategoryLabel(category)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold tracking-[-0.005em] text-[#1D1D1F]">
              Order &amp; Bag
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#6E6E73]">
              <li>
                <Link to="/cart" className="transition-colors hover:text-[#1D1D1F]">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/account/orders" className="transition-colors hover:text-[#1D1D1F]">
                  Order History
                </Link>
              </li>
              <li>
                <Link to="/account/addresses" className="transition-colors hover:text-[#1D1D1F]">
                  Shipping Addresses
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold tracking-[-0.005em] text-[#1D1D1F]">
              Account
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#6E6E73]">
              <li>
                <Link to="/login" className="transition-colors hover:text-[#1D1D1F]">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-[#1D1D1F]">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/account" className="transition-colors hover:text-[#1D1D1F]">
                  Manage Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-black/[0.08] pt-6 text-[12px] text-[#86868B] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <p>Prices shown in MAD &middot; Secured by Stripe Checkout</p>
        </div>
      </div>
    </footer>
  );
}
