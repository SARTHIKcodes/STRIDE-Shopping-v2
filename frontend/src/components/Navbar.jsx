import { useState, useEffect } from "react";
import {
	ShoppingBag,
	Heart,
	User,
	Search,
	Globe,
	Bell,
	Menu,
	X,
	Lock,
	LogOut,
	LogIn,
	Check,
	Sparkles,
	Moon,
	Sun,
} from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useUserStore } from "../stores/useUserStore";
import { useCartStore } from "../stores/useCartStore";
import { useWishlistStore } from "../stores/useWishlistStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { COUNTRIES } from "../lib/currency";
import { useThemeStore } from "../stores/useThemeStore";

const Navbar = () => {
	const { user, logout } = useUserStore();
	const isAdmin = user?.role === "admin";
	const { cart, openDrawer } = useCartStore();
	const { items: wishlistItems } = useWishlistStore();
	const {
		country,
		setCountry,
		notifications,
		markAllNotificationsRead,
		abVariant,
	} = useStorefrontStore();

	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [notifOpen, setNotifOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const { theme, toggleTheme } = useThemeStore();
	const navigate = useNavigate();
    const location = useLocation();
    useEffect(() => { if (location.pathname === "/discover") setSearchQuery(new URLSearchParams(location.search).get("q") || ""); }, [location.pathname, location.search]);

	const countryConfig = COUNTRIES[country] || COUNTRIES.IN;
	const unreadCount = notifications.filter((n) => !n.read).length;
	const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);
	const navItems = [
		{ label: "Discover", to: "/discover" },
		{ label: "All Products", to: "/shop" },
	];

	useEffect(() => {
		const onKeyDown = (e) => {
			if (e.key === "Escape") {
				setNotifOpen(false);
				setMobileMenuOpen(false);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	const handleSearchSubmit = (e) => {
		e.preventDefault();
		const q = searchQuery.trim();
		if (q) {
			navigate(`/discover?q=${encodeURIComponent(q)}`);
			setMobileMenuOpen(false);
		} else {
			navigate("/shop");
		}
	};

	return (
		<header className='sticky top-0 z-40 w-full bg-white dark:bg-[#111827] border-b border-[#E5E7EB] dark:border-[#374151]'>
			{/* Country-specific Promotional Utility Strip */}
			<div className='bg-[#0D1012] text-white text-[10px] sm:text-[11px] py-1.5 px-4'>
				<div className='max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2'>
					<p className='font-medium tracking-[0.12em] uppercase truncate'>
						{abVariant === "B" && country === "IN"
							? "VARIANT B FLASH: FREE EXPRESS COURIER + EXTRA 15% OFF · CODE STRIDE15"
							: countryConfig.promoText}
					</p>

					<div className='flex items-center gap-3 ml-auto'>
						<label htmlFor='country-selector' className='sr-only'>
							Select country and currency
						</label>
						<div className='flex items-center gap-1.5'>
							<Globe className='w-3.5 h-3.5 text-[#767A7F]' aria-hidden='true' />
							<select
								id='country-selector'
								value={country}
								onChange={(e) => setCountry(e.target.value)}
								className='bg-transparent text-white text-xs font-semibold uppercase tracking-wider focus:outline-none cursor-pointer'
							>
								{Object.values(COUNTRIES).map((c) => (
									<option key={c.code} value={c.code} className='bg-[#0D1012] text-white'>
										{c.code} ({c.symbol} {c.currency})
									</option>
								))}
							</select>
						</div>
					</div>
				</div>
			</div>

			{/* Main Navigation */}
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				<div className='h-16 flex items-center justify-between gap-3'>
					<div className='flex items-center gap-5 xl:gap-7 min-w-0'>
						<button
							type='button'
							className='lg:hidden p-2 -ml-2 text-[#0D1012] hover:bg-[#F7F8FA] rounded-full'
							onClick={() => setMobileMenuOpen((v) => !v)}
							aria-label='Toggle navigation menu'
							aria-expanded={mobileMenuOpen}
						>
							{mobileMenuOpen ? <X className='w-5 h-5' /> : <Menu className='w-5 h-5' />}
						</button>

						<Link
							to='/'
							className='font-display shrink-0 text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#0D1012] uppercase flex items-center gap-1.5'
						>
							<span>STRIDE</span>
							<span className='w-2 h-2 rounded-full bg-[#007DB5]' aria-hidden='true' />
						</Link>

						<nav className='hidden lg:flex items-center gap-4 xl:gap-5 text-xs xl:text-sm font-semibold text-[#0D1012]' aria-label='Primary'>
							{navItems.map((item) => (
								<Link
									key={item.to}
									to={item.to}
									className={`relative py-2 whitespace-nowrap transition-colors ${
										location.pathname === item.to || (item.to === "/shop" && location.pathname === "/shop")
											? "text-[#007DB5]"
											: "hover:text-[#007DB5]"
									}`}
								>
									{item.label}
								</Link>
							))}
						</nav>
					</div>

					{/* Desktop Search */}
					<form onSubmit={handleSearchSubmit} className='hidden xl:flex flex-1 max-w-[280px] relative'>
						<label htmlFor='desktop-search' className='sr-only'>
							Search products
						</label>
						<Search
							className='w-4 h-4 text-[#767A7F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none'
							aria-hidden='true'
						/>
						<input
							id='desktop-search'
							type='search'
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder='Search any product…'
							className='w-full pl-9 pr-3 py-2 text-sm bg-[#F7F8FA] border border-[#E5E7EB] rounded-full text-[#0D1012] placeholder-[#767A7F] focus:bg-white focus:border-[#0D1012] focus:outline-none transition-colors'
						/>
					</form>

					{/* Action Icons */}
					<div className='flex items-center gap-1 sm:gap-1.5 shrink-0'>
						<button
							type='button'
							onClick={toggleTheme}
							className='p-2 text-[#0D1012] dark:text-[#F3F4F6] hover:bg-[#F7F8FA] dark:hover:bg-[#1F2937] rounded-full transition-colors'
							aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
							title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
						>
							{theme === "dark" ? <Sun className='w-5 h-5' /> : <Moon className='w-5 h-5' />}
						</button>
						{/* Notification Bell (Price Drop & Back-in-Stock) */}
						<div className='relative'>
							<button
								type='button'
								onClick={() => setNotifOpen((v) => !v)}
								className='relative p-2 text-[#0D1012] hover:bg-[#F7F8FA] rounded-full transition-colors'
								aria-label={`Notifications, ${unreadCount} unread`}
								aria-expanded={notifOpen}
							>
								<Bell className='w-5 h-5' />
								{unreadCount > 0 && (
									<span className='absolute top-1 right-1 w-4 h-4 rounded-full bg-[#BF2E35] text-white text-[10px] font-bold flex items-center justify-center'>
										{unreadCount}
									</span>
								)}
							</button>

							{notifOpen && (
								<div
									className='absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] bg-white border border-[#E5E7EB] shadow-xl rounded-xl p-3 z-50'
									role='dialog'
									aria-label='Price-drop and back-in-stock alerts'
								>
									<div className='flex items-center justify-between pb-2 mb-2 border-b border-[#E5E7EB]'>
										<span className='text-xs font-bold uppercase tracking-wider text-[#0D1012]'>
											Alerts ({unreadCount})
										</span>
										<button
											type='button'
											onClick={markAllNotificationsRead}
											className='text-xs text-[#007DB5] hover:underline flex items-center gap-1'
										>
											<Check className='w-3 h-3' /> Mark all read
										</button>
									</div>
									<div className='max-h-64 overflow-y-auto divide-y divide-[#E5E7EB]'>
										{notifications.length === 0 ? (
											<p className='text-xs text-[#767A7F] py-4 text-center'>No alerts yet.</p>
										) : (
											notifications.map((n) => (
												<Link
													key={n.id}
													to={n.productId ? `/product/${n.productId}` : "/wishlist"}
													onClick={() => setNotifOpen(false)}
													className={`block py-2.5 px-2 rounded hover:bg-[#F7F8FA] ${
														n.read ? "opacity-70" : "bg-[#F7F8FA]/60"
													}`}
												>
													<div className='flex items-center gap-1.5 mb-0.5'>
														<span
															className={`w-1.5 h-1.5 rounded-full ${
																n.type === "price-drop" ? "bg-[#BF2E35]" : "bg-[#007DB5]"
															}`}
														/>
														<p className='text-xs font-semibold text-[#0D1012] truncate'>{n.title}</p>
													</div>
													<p className='text-xs text-[#767A7F] line-clamp-2'>{n.message}</p>
												</Link>
											))
										)}
									</div>
								</div>
							)}
						</div>

						{/* Wishlist */}
						<Link
							to='/wishlist'
							className='relative p-2 text-[#0D1012] hover:bg-[#F7F8FA] rounded-full transition-colors'
							aria-label={`Wishlist, ${wishlistItems.length} saved items`}
						>
							<Heart className='w-5 h-5' />
							{wishlistItems.length > 0 && (
								<span className='absolute top-1 right-1 w-4 h-4 rounded-full bg-[#0D1012] text-white text-[10px] font-bold flex items-center justify-center'>
									{wishlistItems.length}
								</span>
							)}
						</Link>

						{/* Cart Drawer Trigger */}
						<button
							type='button'
							onClick={openDrawer}
							className='relative p-2 text-[#0D1012] hover:bg-[#F7F8FA] rounded-full transition-colors'
							aria-label={`Shopping bag, ${totalCartItems} items`}
						>
							<ShoppingBag className='w-5 h-5' />
							{totalCartItems > 0 && (
								<span className='absolute top-1 right-1 w-4 h-4 rounded-full bg-[#007DB5] text-white text-[10px] font-bold flex items-center justify-center'>
									{totalCartItems}
								</span>
							)}
						</button>

						{/* Admin Link */}
						{isAdmin && (
							<Link
								to='/secret-dashboard'
								className='hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0D1012] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#007DB5] transition-colors'
							>
								<Lock className='w-3.5 h-3.5' />
								<span>Admin</span>
							</Link>
						)}

						{/* Account / Auth */}
						{user ? (
							<div className='flex items-center gap-1.5'>
								<Link
									to='/account'
									className='inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#E5E7EB] rounded-full text-xs font-semibold text-[#0D1012] hover:border-[#0D1012] transition-colors'
									aria-label='Account dashboard'
								>
									<User className='w-4 h-4' />
									<span className='hidden sm:inline max-w-[90px] truncate'>{user.name.split(" ")[0]}</span>
									<span className='hidden md:inline-flex items-center gap-0.5 text-[10px] text-[#007DB5] font-bold'>
										<Sparkles className='w-3 h-3' />
										{user.loyaltyPoints}
									</span>
								</Link>
								<button
									type='button'
									onClick={logout}
									className='hidden sm:inline-flex p-2 text-[#767A7F] hover:text-[#BF2E35] rounded-full transition-colors'
									aria-label='Log out'
									title='Log out'
								>
									<LogOut className='w-4 h-4' />
								</button>
							</div>
						) : (
							<Link
								to='/login'
								className='inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-colors'
							>
								<LogIn className='w-3.5 h-3.5' />
								<span>Sign In</span>
							</Link>
						)}
					</div>
				</div>
			</div>

			{/* Mobile / Tablet Drawer Menu */}
			{mobileMenuOpen && (
				<div className='lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-4'>
					<form onSubmit={handleSearchSubmit} className='relative'>
						<Search className='w-4 h-4 text-[#767A7F] absolute left-3 top-1/2 -translate-y-1/2' />
						<input
							type='search'
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder='Search products, brands...'
							className='w-full pl-9 pr-3 py-2 text-sm bg-[#F7F8FA] border border-[#E5E7EB] rounded-full'
						/>
					</form>
					<nav className='grid grid-cols-2 gap-2 text-sm font-semibold' aria-label='Mobile'>
                        <Link to='/discover' onClick={() => setMobileMenuOpen(false)} className='p-2 rounded bg-[#F7F8FA]'>Discover all categories</Link>
						<Link to='/shop' onClick={() => setMobileMenuOpen(false)} className='p-2 rounded bg-[#F7F8FA]'>
							All Products
						</Link>
						<Link to='/wishlist' onClick={() => setMobileMenuOpen(false)} className='p-2 rounded bg-[#F7F8FA]'>
							Wishlist ({wishlistItems.length})
						</Link>
						<Link to='/cart' onClick={() => setMobileMenuOpen(false)} className='p-2 rounded bg-[#F7F8FA]'>
							Cart ({totalCartItems})
						</Link>
						{isAdmin && (
							<Link to='/secret-dashboard' onClick={() => setMobileMenuOpen(false)} className='p-2 rounded bg-[#0D1012] text-white col-span-2'>
								Admin Dashboard
							</Link>
						)}
					</nav>
				</div>
			)}
		</header>
	);
};

export default Navbar;
