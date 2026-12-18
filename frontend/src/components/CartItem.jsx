import { Minus, Plus, Trash, Bookmark, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";
import { useCartStore } from "../stores/useCartStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { formatPrice } from "../lib/currency";
import LazyImage from "./LazyImage";

const CartItem = ({ item }) => {
	const { removeFromCart, updateQuantity, changeItemVariant, saveForLater } = useCartStore();
	const { country } = useStorefrontStore();

	const lid = item.lineId || item._id;
	const colors = item.colors || [{ name: item.selectedColor || "Black" }];
	const sizes = item.sizes || [item.selectedSize || "M"];
	const maxStock = item.maxStock ?? 12;
	const lowStock = maxStock <= 3;

	return (
		<div className='rounded-lg border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-xs'>
			<div className='flex flex-col sm:flex-row gap-4'>
				<Link to={`/product/${item._id}`} className='w-24 h-28 rounded overflow-hidden shrink-0 bg-[#F7F8FA]'>
					<LazyImage src={item.image} fallbackSrc='/shoes.jpg' alt={item.name} className='w-full h-full object-cover' />
				</Link>

				<div className='flex-1 min-w-0 space-y-2'>
					<div className='flex items-start justify-between gap-3'>
						<div>
							<p className='text-[11px] font-bold uppercase tracking-wider text-[#767A7F]'>
								{item.brand} · {item.sku}
							</p>
							<Link
								to={`/product/${item._id}`}
								className='text-base font-bold text-[#0D1012] hover:text-[#007DB5] transition-colors'
							>
								{item.name}
							</Link>
						</div>

						<div className='text-right shrink-0'>
							<p className='text-base font-extrabold text-[#0D1012]'>
								{formatPrice(item.price * item.quantity, country)}
							</p>
							{item.originalPrice > item.price && (
								<p className='text-xs text-[#767A7F] line-through'>
									{formatPrice(item.originalPrice * item.quantity, country)}
								</p>
							)}
						</div>
					</div>

					{/* Variant Change Controls */}
					<div className='flex flex-wrap items-center gap-3 pt-1'>
						<label className='text-xs text-[#767A7F] flex items-center gap-1.5'>
							<span>Color:</span>
							<select
								value={item.selectedColor || colors[0]?.name}
								onChange={(e) => changeItemVariant(lid, e.target.value, item.selectedSize || sizes[0])}
								className='px-2 py-1 border border-[#E5E7EB] rounded text-xs font-semibold text-[#0D1012] bg-[#F7F8FA]'
							>
								{colors.map((c) => (
									<option key={c.name} value={c.name}>
										{c.name}
									</option>
								))}
							</select>
						</label>

						<label className='text-xs text-[#767A7F] flex items-center gap-1.5'>
							<span>Size:</span>
							<select
								value={item.selectedSize || sizes[0]}
								onChange={(e) => changeItemVariant(lid, item.selectedColor || colors[0]?.name, e.target.value)}
								className='px-2 py-1 border border-[#E5E7EB] rounded text-xs font-semibold text-[#0D1012] bg-[#F7F8FA]'
							>
								{sizes.map((s) => (
									<option key={s} value={s}>
										{s}
									</option>
								))}
							</select>
						</label>
					</div>

					{lowStock && (
						<p className='inline-flex items-center gap-1.5 text-xs font-semibold text-[#BF2E35]'>
							<AlertTriangle className='w-3.5 h-3.5' />
							Stock Warning: Only {maxStock} left in this variant
						</p>
					)}

					<div className='flex flex-wrap items-center justify-between gap-3 pt-2'>
						<div className='inline-flex items-center border border-[#E5E7EB] rounded'>
							<button
								type='button'
								onClick={() => updateQuantity(lid, item.quantity - 1)}
								aria-label='Decrease quantity'
								className='p-1.5 hover:bg-[#F7F8FA] text-[#0D1012]'
							>
								<Minus className='w-3.5 h-3.5' />
							</button>
							<span className='px-3 text-xs font-bold'>{item.quantity}</span>
							<button
								type='button'
								onClick={() => updateQuantity(lid, item.quantity + 1)}
								aria-label='Increase quantity'
								className='p-1.5 hover:bg-[#F7F8FA] text-[#0D1012]'
							>
								<Plus className='w-3.5 h-3.5' />
							</button>
						</div>

						<div className='flex items-center gap-4 text-xs font-semibold'>
							<button
								type='button'
								onClick={() => saveForLater(lid)}
								className='inline-flex items-center gap-1 text-[#007DB5] hover:underline'
							>
								<Bookmark className='w-3.5 h-3.5' /> Save for later
							</button>
							<button
								type='button'
								onClick={() => removeFromCart(lid)}
								className='inline-flex items-center gap-1 text-[#BF2E35] hover:underline'
							>
								<Trash className='w-3.5 h-3.5' /> Remove
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CartItem;
