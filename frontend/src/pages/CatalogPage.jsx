import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, ChevronLeft, ChevronRight, Star, Search } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { CATEGORY_DEFINITIONS, COLOR_SWATCHES } from "../data/catalog";
import { formatPrice } from "../lib/currency";
import ProductCard from "../components/ProductCard";
import QuickViewModal from "../components/QuickViewModal";

const PRICE_RANGES = [
	{ id: "500-2000", min: 500, max: 2000 },
	{ id: "2000-5000", min: 2000, max: 5000 },
	{ id: "5000-10000", min: 5000, max: 10000 },
	{ id: "10000+", min: 10000, max: Infinity },
];

const APPAREL_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const SHOE_SIZES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11", "UK 12"];
const GENDERS = ["Men", "Women", "Unisex"];
const BRANDS = ["Nike", "Adidas", "Puma"];

const CatalogPage = () => {
	const { category: routeCategory } = useParams();
	const [searchParams, setSearchParams] = useSearchParams();
	const { products, fetchAllProducts } = useProductStore();
	const { country } = useStorefrontStore();

	const initialQuery = searchParams.get("q") || "";
	const initialBadge = searchParams.get("badge") || "";

	const [searchText, setSearchText] = useState(initialQuery);
	const [selectedCategories, setSelectedCategories] = useState(routeCategory ? [routeCategory] : []);
	const [selectedGenders, setSelectedGenders] = useState([]);
	const [selectedPriceRange, setSelectedPriceRange] = useState("");
	const [selectedSizes, setSelectedSizes] = useState([]);
	const [selectedColors, setSelectedColors] = useState([]);
	const [selectedBrands, setSelectedBrands] = useState([]);
	const [minRating, setMinRating] = useState(0);
	const [inStockOnly, setInStockOnly] = useState(false);
	const [selectedBadge, setSelectedBadge] = useState(initialBadge);
	const [sortBy, setSortBy] = useState("popularity");

	// Pagination & Infinite Scroll
	const [scrollMode, setScrollMode] = useState("pagination"); // "pagination" | "infinite"
	const [page, setPage] = useState(1);
	const [infiniteLimit, setInfiniteLimit] = useState(8);
	const pageSize = 8;
	const sentinelRef = useRef(null);

	const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
	const [quickViewState, setQuickViewState] = useState(null);

	useEffect(() => {
		fetchAllProducts();
	}, [fetchAllProducts]);

	useEffect(() => {
		setSelectedCategories(routeCategory ? [routeCategory] : []);
		setPage(1);
	}, [routeCategory]);

	useEffect(() => {
		setSearchText(searchParams.get("q") || "");
		setSelectedBadge(searchParams.get("badge") || "");
	}, [searchParams]);

	const toggleArrayValue = (setter, value) => {
		setter((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
		setPage(1);
	};

	const clearAllFilters = () => {
		setSearchText("");
		setSelectedCategories(routeCategory ? [routeCategory] : []);
		setSelectedGenders([]);
		setSelectedPriceRange("");
		setSelectedSizes([]);
		setSelectedColors([]);
		setSelectedBrands([]);
		setMinRating(0);
		setInStockOnly(false);
		setSelectedBadge("");
		setSearchParams({});
		setPage(1);
	};

	const filteredProducts = useMemo(() => {
		let list = [...products];

		if (searchText.trim()) {
			const q = searchText.trim().toLowerCase();
			list = list.filter(
				(p) =>
					p.name.toLowerCase().includes(q) ||
					p.brand.toLowerCase().includes(q) ||
					p.category.toLowerCase().includes(q) ||
					p.sku?.toLowerCase().includes(q)
			);
		}

		if (selectedCategories.length > 0) {
			list = list.filter((p) => selectedCategories.includes(p.category.toLowerCase()));
		}

		if (selectedGenders.length > 0) {
			list = list.filter((p) => selectedGenders.includes(p.gender));
		}

		if (selectedPriceRange) {
			const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
			if (range) {
				list = list.filter((p) => p.price >= range.min && p.price <= range.max);
			}
		}

		if (selectedSizes.length > 0) {
			list = list.filter((p) => p.sizes?.some((s) => selectedSizes.includes(s)));
		}

		if (selectedColors.length > 0) {
			list = list.filter((p) => p.colors?.some((c) => selectedColors.includes(c.name)));
		}

		if (selectedBrands.length > 0) {
			list = list.filter((p) => selectedBrands.includes(p.brand));
		}

		if (minRating > 0) {
			list = list.filter((p) => (p.rating || 0) >= minRating);
		}

		if (inStockOnly) {
			list = list.filter((p) => {
				const vals = Object.values(p.stockByVariant || {});
				return vals.length === 0 || vals.some((v) => v > 0);
			});
		}

		if (selectedBadge) {
			list = list.filter((p) => p.badges?.some((b) => b.toLowerCase() === selectedBadge.toLowerCase()));
		}

		// Sorting
		list.sort((a, b) => {
			if (sortBy === "price-asc") return a.price - b.price;
			if (sortBy === "price-desc") return b.price - a.price;
			if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
			if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
			return (b.popularity || 0) - (a.popularity || 0);
		});

		return list;
	}, [
		products,
		searchText,
		selectedCategories,
		selectedGenders,
		selectedPriceRange,
		selectedSizes,
		selectedColors,
		selectedBrands,
		minRating,
		inStockOnly,
		selectedBadge,
		sortBy,
	]);

	// Infinite scroll observer
	useEffect(() => {
		if (scrollMode !== "infinite") return;
		const el = sentinelRef.current;
		if (!el || typeof IntersectionObserver === "undefined") return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting && infiniteLimit < filteredProducts.length) {
					setInfiniteLimit((n) => Math.min(filteredProducts.length, n + 4));
				}
			},
			{ rootMargin: "150px" }
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [scrollMode, infiniteLimit, filteredProducts.length]);

	const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
	const displayedProducts =
		scrollMode === "infinite"
			? filteredProducts.slice(0, infiniteLimit)
			: filteredProducts.slice((page - 1) * pageSize, page * pageSize);

	const pageTitle = routeCategory
		? CATEGORY_DEFINITIONS.find((c) => c.slug === routeCategory)?.name || routeCategory
		: selectedBadge === "Sale"
		? "Season Sale"
		: "All Products";

	const FilterPanel = () => (
		<div className='space-y-6'>
			<div className='flex items-center justify-between pb-3 border-b border-[#E5E7EB]'>
				<h2 className='font-display text-lg font-extrabold uppercase tracking-tight text-[#0D1012]'>Filters</h2>
				<button
					type='button'
					onClick={clearAllFilters}
					className='text-xs font-semibold text-[#007DB5] hover:underline'
				>
					Reset All
				</button>
			</div>

			{/* Availability */}
			<div>
				<label className='flex items-center justify-between cursor-pointer'>
					<span className='text-xs font-bold uppercase tracking-wider text-[#0D1012]'>In Stock Only</span>
					<input
						type='checkbox'
						checked={inStockOnly}
						onChange={(e) => {
							setInStockOnly(e.target.checked);
							setPage(1);
						}}
						className='w-4 h-4 accent-[#0D1012]'
					/>
				</label>
			</div>

			{/* Category */}
			<fieldset>
				<legend className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2.5'>Category</legend>
				<div className='space-y-1.5'>
					{CATEGORY_DEFINITIONS.map((cat) => (
						<label key={cat.slug} className='flex items-center gap-2 text-xs text-[#0D1012] cursor-pointer'>
							<input
								type='checkbox'
								checked={selectedCategories.includes(cat.slug)}
								onChange={() => toggleArrayValue(setSelectedCategories, cat.slug)}
								className='accent-[#0D1012]'
							/>
							<span>{cat.name}</span>
						</label>
					))}
				</div>
			</fieldset>

			{/* Gender */}
			<fieldset>
				<legend className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2.5'>Gender</legend>
				<div className='flex flex-wrap gap-1.5'>
					{GENDERS.map((g) => (
						<button
							key={g}
							type='button'
							onClick={() => toggleArrayValue(setSelectedGenders, g)}
							aria-pressed={selectedGenders.includes(g)}
							className={`px-3 py-1.5 text-xs font-semibold rounded border transition-colors ${
								selectedGenders.includes(g)
									? "bg-[#0D1012] text-white border-[#0D1012]"
									: "bg-white text-[#0D1012] border-[#E5E7EB] hover:border-[#0D1012]"
							}`}
						>
							{g}
						</button>
					))}
				</div>
			</fieldset>

			{/* Price */}
			<fieldset>
				<legend className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2.5'>Price</legend>
				<div className='space-y-1.5'>
					{PRICE_RANGES.map((r) => (
						<label key={r.id} className='flex items-center gap-2 text-xs text-[#0D1012] cursor-pointer'>
							<input
								type='radio'
								name='price-range'
								checked={selectedPriceRange === r.id}
								onChange={() => {
									setSelectedPriceRange(selectedPriceRange === r.id ? "" : r.id);
									setPage(1);
								}}
								onClick={() => {
									if (selectedPriceRange === r.id) setSelectedPriceRange("");
								}}
								className='accent-[#0D1012]'
							/>
							<span>
								{r.max === Infinity
									? `Over ${formatPrice(r.min, country)}`
									: `${formatPrice(r.min, country)} – ${formatPrice(r.max, country)}`}
							</span>
						</label>
					))}
				</div>
			</fieldset>

			{/* Seasonal Color Swatches */}
			<fieldset>
				<legend className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2.5'>Color</legend>
				<div className='flex flex-wrap gap-2'>
					{Object.entries(COLOR_SWATCHES).map(([name, swatch]) => {
						const active = selectedColors.includes(name);
						return (
							<button
								key={name}
								type='button'
								onClick={() => toggleArrayValue(setSelectedColors, name)}
								aria-pressed={active}
								title={name}
								className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-all ${
									active
										? "border-[#0D1012] bg-[#0D1012] text-white"
										: "border-[#E5E7EB] bg-white text-[#0D1012] hover:border-[#0D1012]"
								}`}
							>
								<span
									className='w-3 h-3 rounded-full border'
									style={{ backgroundColor: swatch.filterBg, borderColor: swatch.border }}
								/>
								<span>{name}</span>
							</button>
						);
					})}
				</div>
			</fieldset>

			{/* Sizes */}
			<fieldset>
				<legend className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2'>
					Size (Apparel & UK Footwear)
				</legend>
				<div className='grid grid-cols-3 gap-1.5 mb-2'>
					{APPAREL_SIZES.map((sz) => (
						<button
							key={sz}
							type='button'
							onClick={() => toggleArrayValue(setSelectedSizes, sz)}
							aria-pressed={selectedSizes.includes(sz)}
							className={`py-1 text-xs font-semibold rounded border ${
								selectedSizes.includes(sz)
									? "bg-[#0D1012] text-white border-[#0D1012]"
									: "bg-white text-[#0D1012] border-[#E5E7EB] hover:border-[#0D1012]"
							}`}
						>
							{sz}
						</button>
					))}
				</div>
				<div className='grid grid-cols-3 gap-1.5'>
					{SHOE_SIZES.map((sz) => (
						<button
							key={sz}
							type='button'
							onClick={() => toggleArrayValue(setSelectedSizes, sz)}
							aria-pressed={selectedSizes.includes(sz)}
							className={`py-1 text-[11px] font-semibold rounded border ${
								selectedSizes.includes(sz)
									? "bg-[#0D1012] text-white border-[#0D1012]"
									: "bg-white text-[#0D1012] border-[#E5E7EB] hover:border-[#0D1012]"
							}`}
						>
							{sz}
						</button>
					))}
				</div>
			</fieldset>

			{/* Brand */}
			<fieldset>
				<legend className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2.5'>Brand</legend>
				<div className='space-y-1.5'>
					{BRANDS.map((brand) => (
						<label key={brand} className='flex items-center gap-2 text-xs text-[#0D1012] cursor-pointer'>
							<input
								type='checkbox'
								checked={selectedBrands.includes(brand)}
								onChange={() => toggleArrayValue(setSelectedBrands, brand)}
								className='accent-[#0D1012]'
							/>
							<span>{brand}</span>
						</label>
					))}
				</div>
			</fieldset>

			{/* Rating */}
			<fieldset>
				<legend className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2.5'>Customer Rating</legend>
				<div className='space-y-1.5'>
					{[4.5, 4].map((r) => (
						<button
							key={r}
							type='button'
							onClick={() => {
								setMinRating(minRating === r ? 0 : r);
								setPage(1);
							}}
							className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded border text-xs font-semibold ${
								minRating === r
									? "bg-[#0D1012] text-white border-[#0D1012]"
									: "bg-white text-[#0D1012] border-[#E5E7EB] hover:border-[#0D1012]"
							}`}
						>
							<Star className='w-3.5 h-3.5 fill-current' />
							<span>{r} stars & above</span>
						</button>
					))}
				</div>
			</fieldset>
		</div>
	);

	return (
		<div className='bg-white min-h-screen'>
			{/* Page Header */}
			<div className='bg-[#F7F8FA] border-b border-[#E5E7EB]'>
				<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
					<p className='text-xs font-bold uppercase tracking-[0.16em] text-[#767A7F]'>Storefront Catalog</p>
					<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-1'>
						<h1 className='font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#0D1012]'>
							{pageTitle}
						</h1>
						<p className='text-sm text-[#767A7F]' aria-live='polite'>
							Showing <strong>{displayedProducts.length}</strong> of <strong>{filteredProducts.length}</strong> products
						</p>
					</div>
				</div>
			</div>

			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
				{/* Top Toolbar */}
				<div className='flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-[#E5E7EB]'>
					<div className='flex items-center gap-2 flex-1 min-w-[220px] max-w-md relative'>
						<Search className='w-4 h-4 text-[#767A7F] absolute left-3 top-1/2 -translate-y-1/2' />
						<input
							type='search'
							value={searchText}
							onChange={(e) => {
								setSearchText(e.target.value);
								setPage(1);
							}}
							placeholder='Filter by name, brand, or SKU...'
							aria-label='Filter products by keyword'
							className='w-full pl-9 pr-3 py-2 text-xs bg-[#F7F8FA] border border-[#E5E7EB] rounded focus:bg-white focus:border-[#0D1012] focus:outline-none'
						/>
					</div>

					<div className='flex flex-wrap items-center gap-2'>
						<button
							type='button'
							onClick={() => setMobileFiltersOpen(true)}
							className='lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5E7EB] rounded text-xs font-bold uppercase tracking-wider text-[#0D1012]'
						>
							<SlidersHorizontal className='w-4 h-4' /> Filters
						</button>

						<div className='inline-flex border border-[#E5E7EB] rounded overflow-hidden text-xs'>
							<button
								type='button'
								onClick={() => setScrollMode("pagination")}
								className={`px-2.5 py-2 font-semibold ${
									scrollMode === "pagination" ? "bg-[#0D1012] text-white" : "bg-white text-[#767A7F]"
								}`}
							>
								Pages
							</button>
							<button
								type='button'
								onClick={() => setScrollMode("infinite")}
								className={`px-2.5 py-2 font-semibold ${
									scrollMode === "infinite" ? "bg-[#0D1012] text-white" : "bg-white text-[#767A7F]"
								}`}
							>
								Infinite
							</button>
						</div>

						<label htmlFor='sort-select' className='sr-only'>
							Sort products
						</label>
						<select
							id='sort-select'
							value={sortBy}
							onChange={(e) => setSortBy(e.target.value)}
							className='px-3 py-2 border border-[#E5E7EB] rounded text-xs font-semibold text-[#0D1012] bg-white focus:border-[#0D1012]'
						>
							<option value='popularity'>Sort: Popularity</option>
							<option value='newest'>Sort: Newest</option>
							<option value='price-asc'>Price: Low to High</option>
							<option value='price-desc'>Price: High to Low</option>
							<option value='rating'>Customer Rating</option>
						</select>
					</div>
				</div>

				<div className='flex gap-8 items-start'>
					{/* Desktop Sticky Filter Sidebar */}
					<aside className='hidden lg:block w-64 shrink-0 sticky top-28' aria-label='Product filters'>
						<FilterPanel />
					</aside>

					{/* Mobile Filter Drawer */}
					{mobileFiltersOpen && (
						<div className='fixed inset-0 z-50 lg:hidden flex' role='dialog' aria-modal='true' aria-label='Mobile Filters'>
							<div className='fixed inset-0 bg-black/50' onClick={() => setMobileFiltersOpen(false)} />
							<div className='relative z-10 w-80 max-w-full bg-white h-full overflow-y-auto p-5 shadow-2xl'>
								<div className='flex justify-end mb-2'>
									<button
										type='button'
										onClick={() => setMobileFiltersOpen(false)}
										className='p-1.5 rounded-full hover:bg-[#F7F8FA]'
										aria-label='Close filters'
									>
										<X className='w-5 h-5' />
									</button>
								</div>
								<FilterPanel />
							</div>
						</div>
					)}

					{/* Product Grid */}
					<div className='flex-1 min-w-0'>
						{displayedProducts.length === 0 ? (
							<div className='text-center py-20 border border-[#E5E7EB] rounded-lg bg-[#F7F8FA]'>
								<h2 className='font-display text-2xl font-bold uppercase text-[#0D1012]'>
									No matching products
								</h2>
								<p className='text-sm text-[#767A7F] mt-1'>Try adjusting or clearing your active filters.</p>
								<button
									type='button'
									onClick={clearAllFilters}
									className='mt-4 px-5 py-2.5 bg-[#0D1012] text-white text-xs font-bold uppercase tracking-wider rounded'
								>
									Clear Filters
								</button>
							</div>
						) : (
							<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'>
								{displayedProducts.map((product) => (
									<ProductCard
										key={product._id}
										product={product}
										onQuickView={(p, color) => setQuickViewState({ product: p, color })}
									/>
								))}
							</div>
						)}

						{/* Pagination Controls */}
						{scrollMode === "pagination" && totalPages > 1 && (
							<nav className='mt-10 flex items-center justify-center gap-2' aria-label='Pagination'>
								<button
									type='button'
									onClick={() => setPage((p) => Math.max(1, p - 1))}
									disabled={page === 1}
									className='p-2 border border-[#E5E7EB] rounded hover:border-[#0D1012] disabled:opacity-40'
									aria-label='Previous page'
								>
									<ChevronLeft className='w-4 h-4' />
								</button>
								{Array.from({ length: totalPages }).map((_, idx) => (
									<button
										key={idx}
										type='button'
										onClick={() => setPage(idx + 1)}
										aria-current={page === idx + 1 ? "page" : undefined}
										className={`w-9 h-9 text-xs font-bold rounded border ${
											page === idx + 1
												? "bg-[#0D1012] text-white border-[#0D1012]"
												: "bg-white text-[#0D1012] border-[#E5E7EB] hover:border-[#0D1012]"
										}`}
									>
										{idx + 1}
									</button>
								))}
								<button
									type='button'
									onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
									disabled={page === totalPages}
									className='p-2 border border-[#E5E7EB] rounded hover:border-[#0D1012] disabled:opacity-40'
									aria-label='Next page'
								>
									<ChevronRight className='w-4 h-4' />
								</button>
							</nav>
						)}

						{/* Infinite Scroll Sentinel */}
						{scrollMode === "infinite" && infiniteLimit < filteredProducts.length && (
							<div ref={sentinelRef} className='mt-8 text-center'>
								<button
									type='button'
									onClick={() => setInfiniteLimit((n) => Math.min(filteredProducts.length, n + 4))}
									className='px-6 py-2.5 border border-[#0D1012] text-xs font-bold uppercase tracking-wider rounded hover:bg-[#0D1012] hover:text-white transition-colors'
								>
									Load More ({filteredProducts.length - infiniteLimit} remaining)
								</button>
							</div>
						)}
					</div>
				</div>
			</div>

			{quickViewState && (
				<QuickViewModal
					product={quickViewState.product}
					initialColor={quickViewState.color}
					onClose={() => setQuickViewState(null)}
				/>
			)}
		</div>
	);
};

export default CatalogPage;
