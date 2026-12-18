import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, ShieldCheck, Truck, Zap } from "lucide-react";
import CategoryItem from "../components/CategoryItem";
import FeaturedProducts from "../components/FeaturedProducts";
import ProductCard from "../components/ProductCard";
import QuickViewModal from "../components/QuickViewModal";
import CountdownTimer from "../components/CountdownTimer";
import LazyImage from "../components/LazyImage";
import LazySection from "../components/LazySection";
import { departments } from "../discovery/catalog";
import { CATEGORY_DEFINITIONS } from "../data/catalog";
import { useProductStore } from "../stores/useProductStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { useUserStore } from "../stores/useUserStore";
import { COUNTRIES, formatPrice } from "../lib/currency";

const HomePage = () => {
	const { fetchAllProducts, products } = useProductStore();
	const {
		country,
		banners,
		abVariant,
		trackAbEvent,
		viewedCategories,
		viewedBrands,
		recentlyViewedIds,
	} = useStorefrontStore();
	const { user } = useUserStore();

	const [bannerIdx, setBannerIdx] = useState(0);
	const [quickViewState, setQuickViewState] = useState(null);

	useEffect(() => {
		fetchAllProducts();
		trackAbEvent("impressions");
	}, [fetchAllProducts, trackAbEvent]);

	// Filter admin-managed dynamic banners by active flag, country, and A/B variant
	const activeBanners = useMemo(() => {
		const filtered = banners.filter((b) => {
			if (!b.active) return false;
			const countryMatch = b.countries?.includes("ALL") || b.countries?.includes(country);
			const abMatch = !b.abVariant || b.abVariant === "ALL" || b.abVariant === abVariant;
			return countryMatch && abMatch;
		});
		return filtered.length > 0 ? filtered : banners.filter((b) => b.active);
	}, [banners, country, abVariant]);

	useEffect(() => {
		setBannerIdx(0);
	}, [activeBanners.length, country, abVariant]);

	// Auto-advance hero banner cleanly
	useEffect(() => {
		if (activeBanners.length <= 1) return;
		const timer = setInterval(() => {
			setBannerIdx((i) => (i + 1) % activeBanners.length);
		}, 6500);
		return () => clearInterval(timer);
	}, [activeBanners.length]);

	const currentBanner = activeBanners[bannerIdx] || banners[0];
	const countryCfg = COUNTRIES[country] || COUNTRIES.IN;

	// Personalized Collection Scoring
	const personalizedProducts = useMemo(() => {
		const prefGender = user?.preferences?.preferredGender;
		const prefBrands = user?.preferences?.favoriteBrands || [];

		return [...products]
			.map((p) => {
				let score = p.popularity || 50;
				if (viewedCategories.includes(p.category)) score += 30;
				if (viewedBrands.includes(p.brand)) score += 20;
				if (prefBrands.includes(p.brand)) score += 25;
				if (prefGender && (p.gender === prefGender || p.gender === "Unisex")) score += 20;
				if (recentlyViewedIds.includes(p._id)) score += 10;
				return { product: p, score };
			})
			.sort((a, b) => b.score - a.score)
			.slice(0, 4)
			.map((entry) => entry.product);
	}, [products, user, viewedCategories, viewedBrands, recentlyViewedIds]);

	const featuredProducts = useMemo(() => products.filter((p) => p.isFeatured), [products]);
	const flashSaleProducts = useMemo(
		() => products.filter((p) => p.discountPercent >= 22).slice(0, 4),
		[products]
	);

	return (
		<div className='bg-white text-[#0D1012]'>
			<section className="border-b border-[#E5E7EB] bg-white"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-4 items-center overflow-x-auto whitespace-nowrap"><Link to="/discover" className="font-bold text-sm text-[#007DB5] shrink-0">Explore all departments →</Link>{departments.map(([id,name])=><Link key={id} to={'/discover?department='+id} className="text-xs font-semibold hover:text-[#007DB5] shrink-0">{name}</Link>)}</div></section>
            {/* HERO / DYNAMIC ADMIN BANNERS + A/B TESTING LAYOUT */}
			{currentBanner && (
				<section
					aria-label='Featured Campaign Banners'
					className='relative bg-[#0D1012] text-white overflow-hidden'
				>
					{abVariant === "A" ? (
						/* Variant A: Full-bleed High-Contrast Editorial Banner */
						<div className='relative min-h-[480px] sm:min-h-[540px] flex items-center'>
							<div className='absolute inset-0'>
								<LazyImage
									src={currentBanner.imageUrl}
									fallbackSrc={currentBanner.fallbackUrl || "/shoes.jpg"}
									alt={currentBanner.title}
									priority
									className='w-full h-full object-cover opacity-55'
								/>
								<div className='absolute inset-0 bg-gradient-to-r from-[#000000] via-[#0D1012]/80 to-transparent' />
							</div>

							<div className='relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full'>
								<div className='max-w-2xl space-y-5'>
									<div className='flex flex-wrap items-center gap-3'>
										<span className='px-3 py-1 bg-[#BF2E35] text-white text-xs font-bold uppercase tracking-widest'>
											{currentBanner.badge || "CAMPAIGN"}
										</span>
										<span className='px-2.5 py-1 border border-white/25 text-white/80 text-[11px] font-semibold uppercase tracking-wider'>
											{countryCfg.name} Edition
										</span>
									</div>

									<h1 className='font-display text-5xl sm:text-7xl font-extrabold uppercase leading-[0.95] tracking-tight'>
										{currentBanner.title}
									</h1>

									<p className='text-sm sm:text-base text-white/80 max-w-xl leading-relaxed'>
										{currentBanner.subtitle}
									</p>

									{currentBanner.countdownEnd && (
										<div className='pt-1'>
											<CountdownTimer targetIso={currentBanner.countdownEnd} label='Drop ends' />
										</div>
									)}

									<div className='flex flex-wrap items-center gap-4 pt-2'>
										<Link
											to={currentBanner.ctaLink || "/shop"}
											onClick={() => trackAbEvent("clicks")}
											className='btn-on-dark inline-flex items-center gap-2 px-7 py-3.5 bg-white text-[#0D1012] hover:bg-[#007DB5] hover:text-white text-xs font-bold uppercase tracking-widest transition-colors'
										>
											{currentBanner.ctaLabel || "Shop Now"} <ArrowRight className='w-4 h-4' />
										</Link>
										<Link
											to='/shop'
											className='inline-flex items-center gap-2 px-6 py-3.5 border border-white/30 hover:border-white text-white text-xs font-bold uppercase tracking-widest transition-colors'
										>
											Explore All Drops
										</Link>
									</div>
								</div>
							</div>
						</div>
					) : (
						/* Variant B: Split Contrast Architecture + Live Quick-Pick Cards */
						<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16'>
							<div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-center'>
								<div className='lg:col-span-6 space-y-5'>
									<div className='flex flex-wrap items-center gap-2'>
										<span className='px-3 py-1 bg-[#007DB5] text-white text-xs font-bold uppercase tracking-widest'>
											{currentBanner.badge || "VARIANT B"}
										</span>
										{currentBanner.countdownEnd && (
											<CountdownTimer targetIso={currentBanner.countdownEnd} compact label='Ends' />
										)}
									</div>
									<h1 className='font-display text-5xl sm:text-6xl font-extrabold uppercase leading-[0.95]'>
										{currentBanner.title}
									</h1>
									<p className='text-sm sm:text-base text-white/75 leading-relaxed'>
										{currentBanner.subtitle}
									</p>
									<div className='flex flex-wrap gap-3'>
										<Link
											to={currentBanner.ctaLink || "/shop"}
											onClick={() => trackAbEvent("clicks")}
											className='inline-flex items-center gap-2 px-6 py-3.5 bg-[#007DB5] hover:bg-white hover:text-[#0D1012] text-white text-xs font-bold uppercase tracking-widest transition-colors'
										>
											{currentBanner.ctaLabel || "Shop Now"} <ArrowRight className='w-4 h-4' />
										</Link>
										<Link
											to='/shop?badge=Sale'
											className='inline-flex items-center gap-2 px-6 py-3.5 bg-[#BF2E35] text-white text-xs font-bold uppercase tracking-widest hover:opacity-90'
										>
											View Flash Sale
										</Link>
									</div>
								</div>

								<div className='lg:col-span-6 relative h-80 sm:h-96 rounded-lg overflow-hidden border border-white/15'>
									<LazyImage
										src={currentBanner.imageUrl}
										fallbackSrc={currentBanner.fallbackUrl || "/shoes.jpg"}
										alt={currentBanner.title}
										priority
										className='w-full h-full object-cover'
									/>
								</div>
							</div>
						</div>
					)}

					{/* Banner Carousel Controls */}
					{activeBanners.length > 1 && (
						<div className='absolute bottom-4 right-4 sm:right-8 z-20 flex items-center gap-2'>
							<button
								type='button'
								onClick={() => setBannerIdx((i) => (i - 1 + activeBanners.length) % activeBanners.length)}
								aria-label='Previous campaign banner'
								className='p-2 bg-black/60 hover:bg-black text-white border border-white/20 rounded-full'
							>
								<ChevronLeft className='w-4 h-4' />
							</button>
							<div className='flex gap-1.5'>
								{activeBanners.map((b, idx) => (
									<button
										key={b.id}
										type='button'
										onClick={() => setBannerIdx(idx)}
										aria-label={`Show banner ${idx + 1}: ${b.title}`}
										className={`h-1.5 rounded-full transition-all ${
											idx === bannerIdx ? "w-6 bg-white" : "w-2 bg-white/40"
										}`}
									/>
								))}
							</div>
							<button
								type='button'
								onClick={() => setBannerIdx((i) => (i + 1) % activeBanners.length)}
								aria-label='Next campaign banner'
								className='p-2 bg-black/60 hover:bg-black text-white border border-white/20 rounded-full'
							>
								<ChevronRight className='w-4 h-4' />
							</button>
						</div>
					)}
				</section>
			)}

			{/* Country-Specific Value Props Strip */}
			<section className='border-b border-[#E5E7EB] bg-[#F7F8FA]' aria-label='Regional Storefront Perks'>
				<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs'>
					<div className='flex items-center gap-2.5'>
						<Truck className='w-4 h-4 text-[#007DB5] shrink-0' />
						<span>
							Free shipping in <strong>{countryCfg.name}</strong> over{" "}
							<strong>
								{countryCfg.symbol}
								{countryCfg.freeShippingThreshold.toLocaleString()}
							</strong>
						</span>
					</div>
					<div className='flex items-center gap-2.5'>
						<Zap className='w-4 h-4 text-[#BF2E35] shrink-0' />
						<span>
							Est. delivery in <strong>{countryCfg.deliveryDays[0]}–{countryCfg.deliveryDays[1]} business days</strong>
						</span>
					</div>
					<div className='flex items-center gap-2.5'>
						<ShieldCheck className='w-4 h-4 text-[#0D1012] shrink-0' />
						<span>100% Authentic Verified Stock · 30-Day Returns</span>
					</div>
				</div>
			</section>

			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				{/* Personalized Product Collection */}
				<section className='py-12 border-b border-[#E5E7EB]' aria-label='Personalized Product Collection'>
					<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6'>
						<div>
							<p className='inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#007DB5]'>
								<Sparkles className='w-3.5 h-3.5' /> Personalized Collection
							</p>
							<h2 className='font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#0D1012] mt-1'>
								{user ? `Picked For ${user.name.split(" ")[0]}` : "Picked For Your Rotation"}
							</h2>
							<p className='text-sm text-[#767A7F] mt-1'>
								Tailored to your interest in {viewedCategories.slice(0, 2).join(" & ")}
								{user?.preferences?.shoeSize ? ` · Preferred size ${user.preferences.shoeSize}` : ""}
							</p>
						</div>
						<Link
							to='/shop'
							className='inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0D1012] hover:text-[#007DB5]'
						>
							Shop Full Catalog <ArrowRight className='w-4 h-4' />
						</Link>
					</div>

					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
						{personalizedProducts.map((product) => (
							<ProductCard
								key={product._id}
								product={product}
								onQuickView={(p, color) => setQuickViewState({ product: p, color })}
							/>
						))}
					</div>
				</section>

				{/* Categories Grid (LazySection) */}
				<LazySection className='py-12 border-b border-[#E5E7EB]'>
					<section aria-label='Shop by Category'>
						<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6'>
							<div>
								<p className='text-xs font-bold uppercase tracking-[0.16em] text-[#767A7F]'>Merchandising</p>
								<h2 className='font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#0D1012] mt-1'>
									Explore Categories
								</h2>
							</div>
							<Link
								to='/shop'
								className='inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0D1012] hover:text-[#007DB5]'
							>
								View All Categories <ArrowRight className='w-4 h-4' />
							</Link>
						</div>

						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
							{CATEGORY_DEFINITIONS.map((cat) => (
								<CategoryItem key={cat.slug} category={cat} />
							))}
						</div>
					</section>
				</LazySection>

				{/* Featured Releases Carousel (LazySection) */}
				{featuredProducts.length > 0 && (
					<LazySection className='border-b border-[#E5E7EB]'>
						<FeaturedProducts
							featuredProducts={featuredProducts}
							title='Featured Archive'
							subtitle='High-demand silhouettes verified for performance & daily utility.'
							onQuickView={(p, color) => setQuickViewState({ product: p, color })}
						/>
					</LazySection>
				)}

				{/* Limited-Time Flash Sale Section */}
				<LazySection className='py-12'>
					<section
						aria-label='Limited-time Flash Campaign'
						className='bg-[#0D1012] text-white rounded-xl p-6 sm:p-8'
					>
						<div className='flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/15'>
							<div>
								<span className='px-2.5 py-1 bg-[#BF2E35] text-white text-[11px] font-bold uppercase tracking-widest'>
									Limited-Time Offer
								</span>
								<h2 className='font-display text-3xl sm:text-4xl font-extrabold uppercase mt-2'>
									Season Markdowns · Up To 29% Off
								</h2>
								<p className='text-xs sm:text-sm text-white/70 mt-1'>
									Country pricing active for {countryCfg.name} ({countryCfg.currency}). Starting from{" "}
									{formatPrice(999, country)}.
								</p>
							</div>
							<CountdownTimer
								targetIso={activeBanners[0]?.countdownEnd || new Date(Date.now() + 86400000).toISOString()}
								label='Sale ends in'
							/>
						</div>

						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
							{flashSaleProducts.map((product) => (
								<ProductCard
									key={product._id}
									product={product}
									onQuickView={(p, color) => setQuickViewState({ product: p, color })}
								/>
							))}
						</div>
					</section>
				</LazySection>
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

export default HomePage;
