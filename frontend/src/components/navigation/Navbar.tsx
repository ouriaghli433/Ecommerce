import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ChevronDown,
  LogOut,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { VeranLogo } from '@/components/brand/VeranLogo';
import { MoneyDisplay } from '@/components/common';
import { Button, buttonStyles, Drawer, Input, Modal, Skeleton } from '@/components/ui';
import { useShippingCities } from '@/features/addresses/useAddresses';
import { useLogout } from '@/features/auth/useAuth';
import { useCart } from '@/features/cart/useCart';
import { useActiveCategories } from '@/features/categories/useCategories';
import { getUserRole, useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { cn } from '@/utils/cn';
import { getCategoryLabel } from '@/utils/catalogDisplay';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'VERAN';

export function Navbar() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);

  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const role = getUserRole(user);

  const openCartDrawer = useCartStore((s) => s.openDrawer);
  const { itemCount } = useCart();
  const { data: categories } = useActiveCategories();
  const citiesQuery = useShippingCities(deliveryModalOpen);
  const logout = useLogout();

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [accountMenuOpen]);

  const filteredCities = useMemo(() => {
    const list = citiesQuery.data ?? [];
    const q = cityFilter.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) => c.city.toLowerCase().includes(q));
  }, [citiesQuery.data, cityFilter]);

  const initials = user
    ? `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || 'U'
    : '';

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout.mutateAsync();
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl saturate-150">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand & Global Links */}
        <div className="flex items-center gap-7">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] lg:hidden"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>

            <Link
              to="/"
              aria-label={`${APP_NAME} Home`}
              className="inline-flex items-center text-[#1D1D1F] transition-opacity hover:opacity-75"
            >
              <VeranLogo variant="lockup" size="md" />
            </Link>
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-[#F5F5F7] text-[#1D1D1F]'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                )
              }
            >
              Store
            </NavLink>
            <NavLink
              to="/products"
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-[#F5F5F7] text-[#1D1D1F]'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                )
              }
            >
              Catalog
            </NavLink>
            <Link
              to="/products?sort=latest"
              className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
            >
              New Arrivals
            </Link>
            <button
              type="button"
              onClick={() => setDeliveryModalOpen(true)}
              className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
            >
              Delivery
            </button>
            {role === 'admin' && (
              <Link
                to="/admin"
                className="ml-1 rounded-full bg-[#0071E3]/10 px-3.5 py-1.5 text-[13px] font-medium text-[#0071E3] transition-colors hover:bg-[#0071E3]/15"
              >
                Admin
              </Link>
            )}
          </nav>
        </div>

        {/* Center/Right: Search */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden max-w-[280px] flex-1 items-center md:flex lg:max-w-xs"
          role="search"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#86868B]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search catalog..."
              aria-label="Search products"
              className="h-9 w-full rounded-full border border-transparent bg-[#F5F5F7] pr-8 pl-9 text-[13px] text-[#1D1D1F] placeholder:text-[#86868B] transition-all duration-150 hover:bg-[#EBEBF0]/80 focus:border-[#0071E3] focus:bg-white focus:ring-[3px] focus:ring-[#0071E3]/15 focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchTerm('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#86868B] hover:text-[#1D1D1F]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </form>

        {/* Right: Bag & Account */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label="Open shopping cart"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-[#F5F5F7] px-3.5 text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#EBEBF0]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className={cn(
                'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums transition-colors',
                itemCount > 0 ? 'bg-[#0071E3] text-white' : 'bg-[#D2D2D7]/70 text-[#6E6E73]'
              )}
            >
              {itemCount}
            </span>
          </button>

          {token && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-black/[0.08] bg-white pr-3 pl-1.5 text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D1D1F] text-[10px] font-semibold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[100px] truncate sm:inline">{user.first_name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#86868B]" />
              </button>

              {accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setAccountMenuOpen(false)}
                  />
                  <div
                    role="menu"
                    className="animate-modal-enter absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-[20px] border border-black/[0.08] bg-white/95 p-1.5 shadow-[0_18px_48px_-10px_rgba(0,0,0,0.16)] backdrop-blur-xl"
                  >
                    <div className="border-b border-black/[0.06] px-3.5 py-3">
                      <p className="truncate text-[14px] font-semibold text-[#1D1D1F]">
                        {user.first_name} {user.last_name}
                      </p>
                      <p className="truncate text-[12px] text-[#6E6E73]">{user.email}</p>
                    </div>
                    <div className="space-y-0.5 py-1.5">
                      {role === 'admin' && (
                        <Link
                          to="/admin"
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-[12px] px-3 py-2 text-[13px] font-medium text-[#0071E3] transition-colors hover:bg-[#EFF6FF]"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Console
                        </Link>
                      )}
                      <Link
                        to="/account"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block rounded-[12px] px-3 py-2 text-[13px] text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                      >
                        Account Profile
                      </Link>
                      <Link
                        to="/account/orders"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block rounded-[12px] px-3 py-2 text-[13px] text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                      >
                        Orders
                      </Link>
                      {role === 'customer' && (
                        <Link
                          to="/account/addresses"
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className="block rounded-[12px] px-3 py-2 text-[13px] text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                        >
                          Shipping Addresses
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-black/[0.06] pt-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-[12px] px-3 py-2 text-[13px] font-medium text-[#D70015] transition-colors hover:bg-[#FFF0F0]"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link to="/login" className={buttonStyles({ variant: 'ghost', size: 'sm', pill: true })}>
                Sign in
              </Link>
              <Link
                to="/register"
                className={buttonStyles({ variant: 'secondary', size: 'sm', pill: true })}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
      </header>

      {/* Delivery Cities Modal */}
      <Modal
        isOpen={deliveryModalOpen}
        onClose={() => {
          setDeliveryModalOpen(false);
          setCityFilter('');
        }}
        title="Delivery Cities & Rates"
        description="Live shipping destinations and fixed delivery fees calculated automatically at checkout."
      >
        {citiesQuery.isLoading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : citiesQuery.isError ? (
          <p className="text-sm text-[#D70015]">Unable to load shipping cities right now.</p>
        ) : (citiesQuery.data ?? []).length === 0 ? (
          <p className="text-sm text-[#6E6E73]">No active shipping cities configured.</p>
        ) : (
          <div className="space-y-4">
            {(citiesQuery.data ?? []).length > 4 && (
              <Input
                type="search"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                placeholder="Filter by city name..."
                aria-label="Filter delivery cities"
                leftElement={<Search className="h-4 w-4" />}
              />
            )}
            {filteredCities.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6E6E73]">
                No delivery zones match &ldquo;{cityFilter}&rdquo;.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredCities.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-[14px] bg-[#F5F5F7] px-4 py-3 text-[14px]"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#1D1D1F]">
                      <MapPin className="h-3.5 w-3.5 text-[#0071E3]" />
                      {item.city}
                    </span>
                    <MoneyDisplay
                      amountInCentimes={item.cost}
                      className="text-[13px] font-semibold text-[#6E6E73]"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Mobile Navigation Drawer */}
      <Drawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        position="left"
        title={<VeranLogo variant="lockup" size="sm" className="text-[#1D1D1F]" />}
      >
        <div className="space-y-6">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="h-10 w-full rounded-full border border-transparent bg-[#F5F5F7] pr-4 pl-10 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:border-[#0071E3] focus:bg-white focus:outline-none"
            />
          </form>

          <div className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
              Store
            </p>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-[12px] px-3 py-2.5 text-[15px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
            >
              Home
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-[12px] px-3 py-2.5 text-[15px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
            >
              Catalog
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setDeliveryModalOpen(true);
              }}
              className="flex w-full items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-left text-[15px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
            >
              <Truck className="h-4 w-4 text-[#0071E3]" />
              Delivery Cities &amp; Rates
            </button>
            <Link
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-[12px] px-3 py-2.5 text-[15px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
            >
              Shopping Bag ({itemCount})
            </Link>
          </div>

          {categories.length > 0 && (
            <div className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
                Categories
              </p>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-[12px] px-3 py-2 text-[14px] text-[#424245] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                >
                  {getCategoryLabel(category)}
                </Link>
              ))}
            </div>
          )}

          <div className="border-t border-black/[0.06] pt-5">
            {token && user ? (
              <div className="space-y-2">
                {role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-[12px] bg-[#EFF6FF] px-3 py-2.5 text-[14px] font-semibold text-[#0071E3]"
                  >
                    Admin Console
                  </Link>
                )}
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-[12px] px-3 py-2.5 text-[14px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
                >
                  Account
                </Link>
                <Button variant="outline" pill className="w-full" onClick={handleLogout}>
                  Sign out
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className={buttonStyles({ variant: 'outline', pill: true, className: 'w-full' })}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className={buttonStyles({ variant: 'secondary', pill: true, className: 'w-full' })}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </Drawer>
    </>
  );
}
