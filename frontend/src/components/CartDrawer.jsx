import { useEffect } from "react";
import { X, ShoppingBag, Trash, ArrowRight, RefreshCw, AlertTriangle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCartStore } from "../stores/useCartStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { useUserStore } from "../stores/useUserStore";
import { COUNTRIES, formatPrice } from "../lib/currency";
import LazyImage from "./LazyImage";

const CartDrawer = () => {
	const {
		cart,
		subtotal,
		isDrawerOpen,
		closeDrawer,
		removeFromCart,
		updateQuantity,
		syncCartNow,
	} = useCartStore();
	const { country } = useStorefrontStore();
	const { user } = useUserStore();
	const navigate = useNavigate();

	const cfg = COUNTRIES[country] || COUNTRIES.IN;
	const convertedSubtotal = subtotal * cfg.rate;
	const freeShippingProgress = Math.min(100, Math.round((convertedSubtotal / cfg.freeShippingThreshold) * 100));

	useEffect(() => {
		const onKey = (e) => {
			if (e.key === "Escape" && isDrawerOpen) closeDrawer();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [isDrawerOpen, closeDrawer]);

	if (!isDrawerOpen) return null;

	return (
		<div className='fixed inset-0 z-50 flex justify-end' role='dialog' aria-modal='true' aria-label='Shopping Cart Drawer'>
			<div className='fixed inset-0 bg-black/50 backdrop-blur-xs' onClick={closeDrawer} />

			<div className='relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E5E7EB]'>
				<div className='px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between'>
					<div className='flex items-center gap-2'>
						<ShoppingBag className='w-5 h-5 text-[#0D1012]' />
						<h2 className='font-display text-xl font-bold uppercase tracking-tight text-[#0D1012]'>
							Your Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
						</h2>
					</div>
					<div className='flex items-center gap-2'>
						<button
							type='button'
							onClick={() => syncCartNow(user?._id)}
							className='text-xs text-[#007DB5] hover:underline inline-flex items-center gap-1'
							title='Synchronize cart across tabs/devices'
						>
							<RefreshCw className='w-3.5 h-3.5' /> Sync
						</button>
						<button
							type='button'
							onClick={closeDrawer}
							className='p-1.5 rounded-full hover:bg-[#F7F8FA] text-[#0D1012]'
							aria-label='Close bag'
						>
							<X className='w-5 h-5' />
						</button>
					</div>
				</div>

				{/* Free shipping meter */}
				<div className='px-5 py-3 bg-[#F7F8FA] border-b border-[#E5E7EB]'>
					<div className='flex justify-between text-xs font-medium text-[#0D1012] mb-1.5'>
						{freeShippingProgress >= 100 ? (
							<span className='text-[#007DB5] font-semibold'>Unlocked Free Express Shipping</span>
						) : (
							<span>
								Add {cfg.symbol}
								{Math.max(0, Math.ceil(cfg.freeShippingThreshold - convertedSubtotal))} more for free shipping
							</span>
						)}
						<span>{freeShippingProgress}%</span>
					</div>
					<div className='w-full h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden'>
						<div
							className='h-full bg-[#0D1012] transition-all duration-300'
							style={{ width: `${freeShippingProgress}%` }}
						/>
					</div>
				</div>

				{/* Items */}
				<div className='flex-1 overflow-y-auto p-5 space-y-4'>
					{cart.length === 0 ? (
						<div className='text-center py-16 space-y-3'>
							<ShoppingBag className='w-12 h-12 text-[#767A7F] mx-auto' />
							<p className='font-display text-xl font-bold uppercase text-[#0D1012]'>Bag is Empty</p>
							<p className='text-sm text-[#767A7F]'>Explore our latest sneakers and outerwear drops.</p>
							<Link
								to='/shop'
								onClick={closeDrawer}
								className='inline-flex items-center gap-2 mt-2 px-5 py-2.5 bg-[#0D1012] text-white text-xs font-bold uppercase tracking-wider rounded'
							>
								Browse Catalog <ArrowRight className='w-4 h-4' />
							</Link>
						</div>
					) : (
						cart.map((item) => {
							const lid = item.lineId || item._id;
							const lowStock = item.maxStock && item.maxStock <= 3;
							return (
								<div key={lid} className='flex gap-3 pb-4 border-b border-[#E5E7EB]'>
									<Link to={`/product/${item._id}`} onClick={closeDrawer} className='w-20 h-20 rounded overflow-hidden shrink-0'>
										<LazyImage src={item.image} alt={item.name} className='w-full h-full object-cover' />
									</Link>
									<div className='flex-1 min-w-0'>
										<div className='flex justify-between gap-2'>
											<Link
												to={`/product/${item._id}`}
												onClick={closeDrawer}
												className='text-sm font-semibold text-[#0D1012] hover:text-[#007DB5] truncate'
											>
												{item.name}
											</Link>
											<button
												type='button'
												onClick={() => removeFromCart(lid)}
												className='text-[#767A7F] hover:text-[#BF2E35]'
												aria-label={`Remove ${item.name}`}
											>
												<Trash className='w-4 h-4' />
											</button>
										</div>
										<p className='text-xs text-[#767A7F] mt-0.5'>
											{item.selectedColor || "Black"} · {item.selectedSize || "M"}
										</p>
										{lowStock && (
											<p className='inline-flex items-center gap-1 text-[11px] font-semibold text-[#BF2E35] mt-1'>
												<AlertTriangle className='w-3 h-3' /> Only {item.maxStock} left
											</p>
										)}
										<div className='flex items-center justify-between mt-2'>
											<div className='inline-flex items-center border border-[#E5E7EB] rounded'>
												<button
													type='button'
													onClick={() => updateQuantity(lid, item.quantity - 1)}
													className='px-2 py-0.5 text-xs font-bold hover:bg-[#F7F8FA]'
													aria-label='Decrease quantity'
												>
													-
												</button>
												<span className='px-2.5 text-xs font-semibold'>{item.quantity}</span>
												<button
													type='button'
													onClick={() => updateQuantity(lid, item.quantity + 1)}
													className='px-2 py-0.5 text-xs font-bold hover:bg-[#F7F8FA]'
													aria-label='Increase quantity'
												>
													+
												</button>
											</div>
											<span className='text-sm font-bold text-[#0D1012]'>
												{formatPrice(item.price * item.quantity, country)}
											</span>
										</div>
									</div>
								</div>
							);
						})
					)}
				</div>

				{/* Footer */}
				{cart.length > 0 && (
					<div className='p-5 border-t border-[#E5E7EB] bg-[#F7F8FA] space-y-3'>
						<div className='flex justify-between items-center'>
							<span className='text-sm text-[#767A7F]'>Estimated Subtotal</span>
							<span className='font-display text-2xl font-bold text-[#0D1012]'>
								{formatPrice(subtotal, country)}
							</span>
						</div>
						<button
							type='button'
							onClick={() => {
								closeDrawer();
								navigate("/cart");
							}}
							className='w-full py-3 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-bold uppercase tracking-widest rounded transition-colors flex items-center justify-center gap-2'
						>
							View Full Bag & Checkout <ArrowRight className='w-4 h-4' />
						</button>
					</div>
				)}
			</div>
		</div>
	);
};

export default CartDrawer;
