import { CompareButton } from "../discovery/ShoppingTools";
import { localRecord } from "../discovery/catalog";
import { convertPrice } from "../lib/currency";
import { useState } from "react";
import { Heart, ShoppingBag, Eye, Star, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useCartStore } from "../stores/useCartStore";
import { useWishlistStore } from "../stores/useWishlistStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { formatPrice } from "../lib/currency";
import LazyImage from "./LazyImage";

const ProductCard = ({ product, onQuickView }) => {
	const [selectedColorIdx, setSelectedColorIdx] = useState(0);
	const [addedFeedback, setAddedFeedback] = useState(false);

	const { addToCart } = useCartStore();
	const { isInWishlist, toggleWishlist } = useWishlistStore();
	const { country, trackAbEvent } = useStorefrontStore();

	const activeColor = product.colors?.[selectedColorIdx] || product.colors?.[0] || {
		name: "Black",
		hex: "#0D1012",
		image: product.image || "/shoes.jpg",
	};

	const defaultSize = product.sizes?.[0] || "M";
	const wishlisted = isInWishlist(product._id);

	// Calculate total stock across variants
	const stockValues = Object.values(product.stockByVariant || {});
	const totalStock = stockValues.length ? stockValues.reduce((a, b) => a + b, 0) : 12;
	const inStock = totalStock > 0;
	const lowStock = inStock && totalStock <= 15;

	const handleQuickAdd = async (e) => {
		e.preventDefault();
		e.stopPropagation();
		const ok = await addToCart(product, {
			color: activeColor.name,
			size: defaultSize,
			quantity: 1,
		});
		if (ok) {
			trackAbEvent("conversions");
			setAddedFeedback(true);
			setTimeout(() => setAddedFeedback(false), 1200);
		}
	};

	const handleWishlist = (e) => {
		e.preventDefault();
		e.stopPropagation();
		toggleWishlist(product, { color: activeColor.name, size: defaultSize });
	};

	return (
		<article className='group flex flex-col bg-white border border-[#E5E7EB] rounded-lg overflow-hidden transition-shadow duration-200 hover:shadow-lg'>
			{/* Image Area */}
			<div className='relative aspect-[4/5] bg-[#F7F8FA] overflow-hidden'>
				<Link to={`/product/${product._id}`} className='block w-full h-full'>
					<LazyImage
						src={activeColor.image || product.image}
						fallbackSrc='/shoes.jpg'
						alt={`${product.name} in ${activeColor.name}`}
						className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
					/>
				</Link>

				{/* Promotional Badges */}
				<div className='absolute top-3 left-3 flex flex-col gap-1.5 z-10'>
					{product.badges?.map((badge) => {
						const isSale = badge.toLowerCase() === "sale";
						const isNew = badge.toLowerCase() === "new";
						return (
							<span
								key={badge}
								className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-xs ${
									isSale
										? "bg-[#BF2E35] text-white"
										: isNew
										? "bg-[#007DB5] text-white"
										: "bg-[#0D1012] text-white"
								}`}
							>
								{badge}
							</span>
						);
					})}
					{product.discountPercent > 0 && (
						<span className='px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-white text-[#BF2E35] border border-[#BF2E35]/30'>
							-{product.discountPercent}%
						</span>
					)}
				</div>

				{/* Wishlist Button */}
				<button
					type='button'
					onClick={handleWishlist}
					aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
					aria-pressed={wishlisted}
					className='absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/95 border border-[#E5E7EB] flex items-center justify-center text-[#0D1012] hover:border-[#0D1012] transition-colors'
				>
					<Heart className={`w-4 h-4 ${wishlisted ? "fill-[#BF2E35] text-[#BF2E35]" : ""}`} />
				</button>

				{/* Quick Actions Bar on Hover / Focus */}
				<div className='absolute inset-x-3 bottom-3 z-10 flex gap-2 opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 sm:group-focus-within:opacity-100 sm:group-focus-within:translate-y-0 transition-all duration-200'>
					{onQuickView && (
						<button
							type='button'
							onClick={(e) => {
								e.preventDefault();
								onQuickView(product, activeColor.name);
							}}
							className='flex-1 py-2 px-3 bg-white/95 hover:bg-white text-[#0D1012] border border-[#E5E7EB] text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-1.5 shadow-sm'
						>
							<Eye className='w-3.5 h-3.5' /> Quick View
						</button>
					)}
					<button
						type='button'
						disabled={!inStock}
						onClick={handleQuickAdd}
						className='flex-1 py-2 px-3 bg-[#0D1012] hover:bg-[#007DB5] disabled:bg-[#767A7F] text-white text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-1.5 shadow-sm transition-colors'
					>
						{addedFeedback ? (
							<>
								<Check className='w-3.5 h-3.5' /> Added
							</>
						) : (
							<>
								<ShoppingBag className='w-3.5 h-3.5' /> Quick Add
							</>
						)}
					</button>
				</div>
			</div>

			{/* Product Metadata */}
			<div className='p-4 flex-1 flex flex-col justify-between gap-2'>
				<div>
					<div className='flex items-center justify-between gap-2 text-[11px] text-[#767A7F] uppercase tracking-wider font-semibold'>
						<span>{product.brand}</span>
						<span className='flex items-center gap-1 text-[#0D1012]'>
							<Star className='w-3 h-3 fill-[#0D1012] text-[#0D1012]' aria-hidden='true' />
							<span>{product.rating?.toFixed(1) || "4.8"}</span>
							<span className='text-[#767A7F]'>({product.reviewCount || 0})</span>
						</span>
					</div>

					<Link to={`/product/${product._id}`} className='block mt-1'>
						<h3 className='text-sm sm:text-base font-bold text-[#0D1012] leading-snug hover:text-[#007DB5] transition-colors line-clamp-2'>
							{product.name}
						</h3>
					</Link>

					{/* Color Swatches */}
					{product.colors?.length > 0 && (
						<div className='flex items-center gap-1.5 mt-2.5' role='group' aria-label='Available colors'>
							{product.colors.map((c, idx) => (
								<button
									key={c.name}
									type='button'
									onClick={() => setSelectedColorIdx(idx)}
									aria-label={`Select color ${c.name}`}
									aria-pressed={idx === selectedColorIdx}
									title={c.name}
									className={`w-4 h-4 rounded-full border transition-transform ${
										idx === selectedColorIdx ? "ring-2 ring-[#0D1012] ring-offset-1 scale-110" : "border-[#D1D5DB]"
									}`}
									style={{ backgroundColor: c.hex }}
								/>
							))}
							<span className='text-[11px] text-[#767A7F] ml-1'>{activeColor.name}</span>
						</div>
					)}
				</div>

				{/* Pricing & Availability */}
				<div className='pt-2 border-t border-[#E5E7EB]/70 flex items-end justify-between gap-2'>
					<div className='flex items-baseline gap-2'>
						<span className='text-base sm:text-lg font-extrabold text-[#0D1012]'>
							{formatPrice(product.price, country)}
						</span>
						{product.originalPrice > product.price && (
							<span className='text-xs text-[#767A7F] line-through'>
								{formatPrice(product.originalPrice, country)}
							</span>
						)}
					</div>
					<span
						className={`text-[11px] font-semibold ${
							!inStock ? "text-[#BF2E35]" : lowStock ? "text-[#007DB5]" : "text-[#767A7F]"
						}`}
					>
						{!inStock ? "Out of stock" : lowStock ? "Low stock" : "In stock"}
					</span>
				</div>
			</div>
		<div className="px-3 pb-3"><CompareButton p={localRecord(product,country,convertPrice)} /></div></article>
	);
};

export default ProductCard;
