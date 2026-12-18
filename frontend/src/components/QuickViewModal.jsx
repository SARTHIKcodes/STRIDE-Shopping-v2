import { useState, useEffect } from "react";
import { X, ShoppingBag, Heart, Star, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useCartStore } from "../stores/useCartStore";
import { useWishlistStore } from "../stores/useWishlistStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { formatPrice } from "../lib/currency";
import LazyImage from "./LazyImage";

const QuickViewModal = ({ product, initialColor, onClose }) => {
	const [selectedColor, setSelectedColor] = useState(initialColor || product?.colors?.[0]?.name || "Black");
	const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || "M");

	const { addToCart } = useCartStore();
	const { isInWishlist, toggleWishlist } = useWishlistStore();
	const { country } = useStorefrontStore();

	useEffect(() => {
		const onKey = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation();
				onClose();
			}
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [onClose]);

	if (!product) return null;

	const activeColorObj = product.colors?.find((c) => c.name === selectedColor) || product.colors?.[0];
	const stockKey = `${selectedColor}-${selectedSize}`;
	const stock = product.stockByVariant?.[stockKey] ?? 10;
	const wishlisted = isInWishlist(product._id);

	const handleAdd = async () => {
		const ok = await addToCart(product, { color: selectedColor, size: selectedSize, quantity: 1 });
		if (ok) onClose();
	};

	return (
		<div
			className='fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs'
			role='dialog'
			aria-modal='true'
			aria-label={`Quick view for ${product.name}`}
			onClick={onClose}
		>
			<div
				className='bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-2'
				onClick={(e) => e.stopPropagation()}
			>
				<div className='relative aspect-square md:aspect-auto bg-[#F7F8FA]'>
					<LazyImage
						src={activeColorObj?.image || product.image}
						fallbackSrc='/shoes.jpg'
						alt={product.name}
						className='w-full h-full object-cover'
					/>
					<button
						type='button'
						onClick={onClose}
						aria-label='Close quick view'
						className='md:hidden absolute top-3 right-3 p-2 bg-white rounded-full shadow'
					>
						<X className='w-4 h-4' />
					</button>
				</div>

				<div className='p-6 flex flex-col justify-between space-y-4'>
					<div>
						<div className='flex items-start justify-between gap-4'>
							<div>
								<p className='text-xs font-bold uppercase tracking-widest text-[#767A7F]'>
									{product.brand} · {product.sku}
								</p>
								<h2 className='font-display text-2xl font-extrabold uppercase text-[#0D1012] mt-1'>
									{product.name}
								</h2>
							</div>
							<button
								type='button'
								onClick={onClose}
								aria-label='Close quick view'
								className='hidden md:inline-flex p-1.5 rounded-full hover:bg-[#F7F8FA] text-[#0D1012]'
							>
								<X className='w-5 h-5' />
							</button>
						</div>

						<div className='flex items-center gap-3 mt-2'>
							<span className='text-xl font-extrabold text-[#0D1012]'>
								{formatPrice(product.price, country)}
							</span>
							{product.originalPrice > product.price && (
								<span className='text-sm text-[#767A7F] line-through'>
									{formatPrice(product.originalPrice, country)}
								</span>
							)}
							<span className='ml-auto flex items-center gap-1 text-xs font-semibold'>
								<Star className='w-3.5 h-3.5 fill-[#0D1012]' /> {product.rating} ({product.reviewCount})
							</span>
						</div>

						<p className='text-xs text-[#767A7F] mt-3 line-clamp-3'>{product.description}</p>

						{/* Color selector */}
						{product.colors?.length > 0 && (
							<div className='mt-4'>
								<p className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2'>
									Color: <span className='text-[#767A7F]'>{selectedColor}</span>
								</p>
								<div className='flex gap-2'>
									{product.colors.map((c) => (
										<button
											key={c.name}
											type='button'
											onClick={() => setSelectedColor(c.name)}
											aria-label={`Color ${c.name}`}
											className={`w-6 h-6 rounded-full border ${
												selectedColor === c.name ? "ring-2 ring-[#0D1012] ring-offset-2" : "border-[#D1D5DB]"
											}`}
											style={{ backgroundColor: c.hex }}
										/>
									))}
								</div>
							</div>
						)}

						{/* Size selector */}
						{product.sizes?.length > 0 && (
							<div className='mt-4'>
								<p className='text-xs font-bold uppercase tracking-wider text-[#0D1012] mb-2'>
									Size: <span className='text-[#767A7F]'>{selectedSize}</span>
								</p>
								<div className='flex flex-wrap gap-1.5'>
									{product.sizes.map((sz) => {
										const szStock = product.stockByVariant?.[`${selectedColor}-${sz}`] ?? 10;
										return (
											<button
												key={sz}
												type='button'
												disabled={szStock === 0}
												onClick={() => setSelectedSize(sz)}
												className={`px-2.5 py-1.5 text-xs font-bold rounded border transition-colors ${
													selectedSize === sz
														? "bg-[#0D1012] text-white border-[#0D1012]"
														: szStock === 0
														? "bg-[#F7F8FA] text-[#767A7F]/50 border-[#E5E7EB] line-through cursor-not-allowed"
														: "bg-white text-[#0D1012] border-[#E5E7EB] hover:border-[#0D1012]"
												}`}
											>
												{sz}
											</button>
										);
									})}
								</div>
							</div>
						)}
					</div>

					<div className='space-y-2.5 pt-4 border-t border-[#E5E7EB]'>
						<div className='flex gap-2'>
							<button
								type='button'
								disabled={stock === 0}
								onClick={handleAdd}
								className='flex-1 py-3 bg-[#0D1012] hover:bg-[#007DB5] disabled:bg-[#767A7F] text-white text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-colors'
							>
								<ShoppingBag className='w-4 h-4' />
								{stock === 0 ? "Out of Stock" : "Add to Cart"}
							</button>
							<button
								type='button'
								onClick={() => toggleWishlist(product, { color: selectedColor, size: selectedSize })}
								aria-label='Toggle wishlist'
								className='px-3.5 py-3 border border-[#E5E7EB] hover:border-[#0D1012] rounded text-[#0D1012]'
							>
								<Heart className={`w-4 h-4 ${wishlisted ? "fill-[#BF2E35] text-[#BF2E35]" : ""}`} />
							</button>
						</div>
						<Link
							to={`/product/${product._id}`}
							onClick={onClose}
							className='w-full py-2 text-xs font-bold uppercase tracking-wider text-[#007DB5] hover:underline flex items-center justify-center gap-1'
						>
							View Full Product Details, 360° & AR <ArrowRight className='w-3.5 h-3.5' />
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
};

export default QuickViewModal;
