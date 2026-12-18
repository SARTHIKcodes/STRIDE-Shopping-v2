import { useEffect } from "react";
import { Link } from "react-router-dom";
import { X, ArrowUpRight, Star, Network, Calculator, Globe, ExternalLink, Sparkles, Info } from "lucide-react";
import { useDiscoveryStore } from "./useDiscoveryStore";
import { useProductStore } from "../stores/useProductStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { departmentName, marketplaceLinks } from "./catalog";
import { money } from "./engine";
import { CompareButton, ProductImage, outline, primary } from "./ShoppingTools";
import QuickViewModal from "../components/QuickViewModal";

export default function DiscoveryQuickViewModal() {
	const item = useDiscoveryStore((s) => s.quickViewItem);
	const handlers = useDiscoveryStore((s) => s.quickViewHandlers);
	const closeQuickView = useDiscoveryStore((s) => s.closeQuickView);
	const products = useProductStore((s) => s.products);
	const fetchAllProducts = useProductStore((s) => s.fetchAllProducts);
	const country = useStorefrontStore((s) => s.country);

	useEffect(() => {
		if (!item) return;
		if (item.kind === "local" && products.length === 0) {
			fetchAllProducts();
		}
	}, [item, products.length, fetchAllProducts]);

	useEffect(() => {
		if (!item || item.kind === "local") return;
		const onKey = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation();
				closeQuickView();
			}
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [item, closeQuickView]);

	if (!item) return null;

	// Local STRIDE catalog items reuse the full interactive QuickViewModal (variants, cart, wishlist)
	if (item.kind === "local") {
		const fullProduct = products.find((p) => p._id === item.localId);
		if (fullProduct) {
			return <QuickViewModal product={fullProduct} onClose={closeQuickView} />;
		}
	}

	const isWeb = item.kind === "web";
	const isGuide = item.kind === "guide";
	const links = marketplaceLinks(item.name, country);
	const primaryUrl = isWeb
		? item.link
		: isGuide
		? links[0]?.url
		: `/product/${encodeURIComponent(item.localId)}`;

	const formattedDate = (() => {
		if (!item.fetchedAt) return null;
		const d = new Date(item.fetchedAt);
		return Number.isNaN(d.getTime()) ? null : d.toLocaleString();
	})();

	const badgeLabel = isWeb
		? item.source || "External listing"
		: isGuide
		? "Search suggestion"
		: "STRIDE catalog";

	const handleAction = (fn) => {
		if (!fn) return;
		closeQuickView();
		fn(item);
	};

	return (
		<div
			className='fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs'
			role='dialog'
			aria-modal='true'
			aria-label={`Quick view for ${item.name}`}
			onClick={closeQuickView}
		>
			<div
				className='bg-white dark:bg-[#111827] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E5E7EB] dark:border-[#334155] grid grid-cols-1 md:grid-cols-2'
				onClick={(e) => e.stopPropagation()}
			>
				{/* Media */}
				<div className='relative bg-[#F7F8FA] dark:bg-[#1F2937] p-6 flex items-center justify-center min-h-[240px] md:min-h-[360px]'>
					<ProductImage key={item.image || item.id} p={item} className='w-full h-64 md:h-80 rounded-lg' />
					<span className='absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0D1012] text-white text-[10px] font-bold uppercase tracking-wider'>
						{isWeb ? <Globe className='w-3 h-3' /> : <Sparkles className='w-3 h-3' />}
						{badgeLabel}
					</span>
					<button
						type='button'
						onClick={closeQuickView}
						aria-label='Close quick view'
						className='md:hidden absolute top-3 right-3 p-2 bg-white dark:bg-[#111827] text-[#0D1012] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#334155] rounded-full shadow'
					>
						<X className='w-4 h-4' />
					</button>
				</div>

				{/* Details */}
				<div className='p-6 flex flex-col justify-between gap-5'>
					<div className='space-y-4'>
						<div className='flex items-start justify-between gap-3'>
							<div>
								<p className='text-xs font-bold uppercase tracking-widest text-[#007DB5]'>
									{departmentName(item.department)}
									{item.brand ? ` · ${item.brand}` : ""}
								</p>
								<h2 className='font-display text-2xl font-extrabold uppercase text-[#0D1012] dark:text-[#F3F4F6] mt-1 leading-tight'>
									{item.name}
								</h2>
							</div>
							<button
								type='button'
								onClick={closeQuickView}
								aria-label='Close quick view'
								className='hidden md:inline-flex p-1.5 rounded-full hover:bg-[#F7F8FA] dark:hover:bg-[#1F2937] text-[#0D1012] dark:text-[#F3F4F6] shrink-0'
							>
								<X className='w-5 h-5' />
							</button>
						</div>

						{/* Price & Rating */}
						<div className='flex flex-wrap items-center gap-3'>
							<span className='text-xl font-extrabold text-[#0D1012] dark:text-[#F3F4F6]'>
								{item.price != null ? money(item.price, item.currency) : item.priceLabel || "Check retailer price"}
							</span>
							{item.rating != null && (
								<span className='inline-flex items-center gap-1 text-xs font-semibold text-[#0D1012] dark:text-[#F3F4F6] bg-[#F7F8FA] dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#334155] rounded-full px-2.5 py-1'>
									<Star className='w-3.5 h-3.5 fill-[#0D1012] dark:fill-[#F3F4F6]' />
									{item.rating}/5
									{item.reviewCount != null ? ` (${item.reviewCount})` : ""}
								</span>
							)}
						</div>

						{/* Description */}
						{item.description && (
							<p className='text-xs sm:text-sm text-[#767A7F] dark:text-[#9CA3AF] leading-relaxed'>
								{item.description}
							</p>
						)}

						{/* Status / Disclosure Notice */}
						<div className='flex items-start gap-2 rounded-lg bg-[#F7F8FA] dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#334155] p-3 text-xs text-[#767A7F] dark:text-[#9CA3AF]'>
							<Info className='w-4 h-4 text-[#007DB5] shrink-0 mt-0.5' />
							<div>
								{isWeb ? (
									<>
										<p>Seller-reported external listing from <strong className='text-[#0D1012] dark:text-[#F3F4F6]'>{item.source}</strong>. Verify final price, specs, and availability on the retailer page.</p>
										{formattedDate && <p className='mt-1 text-[11px]'>Fetched: {formattedDate}</p>}
									</>
								) : isGuide ? (
									<p>Discovery suggestion only — not confirmed in-stock inventory. Use the store links below to check live listings and prices.</p>
								) : (
									<p>STRIDE catalog item. Open the full product page for stock, sizes, and reviews.</p>
								)}
							</div>
						</div>

						{/* Specs preview if available */}
						{Array.isArray(item.specifications) && item.specifications.length > 0 && (
							<div className='space-y-1.5'>
								<p className='text-[11px] font-bold uppercase tracking-wider text-[#0D1012] dark:text-[#F3F4F6]'>
									Key Details
								</p>
								<dl className='grid grid-cols-2 gap-x-3 gap-y-1 text-xs'>
									{item.specifications.slice(0, 6).map((s) => (
										<div key={s.label}>
											<dt className='text-[#767A7F] dark:text-[#9CA3AF]'>{s.label}</dt>
											<dd className='font-semibold text-[#0D1012] dark:text-[#F3F4F6]'>{s.value}</dd>
										</div>
									))}
								</dl>
							</div>
						)}
					</div>

					{/* Actions */}
					<div className='space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#334155]'>
						<div className='flex flex-wrap gap-2'>
							{item.kind === "local" ? (
								<Link to={primaryUrl} onClick={closeQuickView} className={primary + " flex-1"}>
									View Product <ArrowUpRight className='w-4 h-4' />
								</Link>
							) : (
								<a
									href={primaryUrl}
									target='_blank'
									rel='noopener noreferrer'
									className={primary + " flex-1"}
								>
									{isWeb ? "View Listing" : "Search Shops"} <ExternalLink className='w-4 h-4' />
								</a>
							)}
							<CompareButton p={item} />
						</div>

						<div className='flex flex-wrap gap-2'>
							{handlers?.onSelect ? (
								<button type='button' onClick={() => handleAction(handlers.onSelect)} className={outline}>
									<Network className='w-3.5 h-3.5' /> Similar
								</button>
							) : (
								<Link
									to={`/discover?q=${encodeURIComponent(item.name)}`}
									onClick={closeQuickView}
									className={outline}
								>
									<Network className='w-3.5 h-3.5' /> Explore Similar
								</Link>
							)}
							{handlers?.onCost && (
								<button type='button' onClick={() => handleAction(handlers.onCost)} className={outline}>
									<Calculator className='w-3.5 h-3.5' /> Cost / use
								</button>
							)}
						</div>

						{/* Marketplace quick links */}
						{(isWeb || isGuide) && links.length > 0 && (
							<div className='pt-1'>
								<p className='text-[10px] font-bold uppercase tracking-wider text-[#767A7F] dark:text-[#9CA3AF] mb-1.5'>
									Search More Stores
								</p>
								<div className='flex flex-wrap gap-1.5'>
									{links.map((s) => (
										<a
											key={s.name}
											href={s.url}
											target='_blank'
											rel='noopener noreferrer'
											className='inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#E5E7EB] dark:border-[#334155] text-[11px] font-semibold text-[#0D1012] dark:text-[#F3F4F6] hover:border-[#007DB5] hover:text-[#007DB5] transition-colors'
										>
											{s.name} <ArrowUpRight className='w-3 h-3' />
										</a>
									))}
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
