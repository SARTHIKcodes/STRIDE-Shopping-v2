import { Link } from "react-router-dom";
import { ShoppingBag, RefreshCw, Bookmark, ArrowRight } from "lucide-react";
import { useCartStore } from "../stores/useCartStore";
import { useUserStore } from "../stores/useUserStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { formatPrice } from "../lib/currency";
import CartItem from "../components/CartItem";
import PeopleAlsoBought from "../components/PeopleAlsoBought";
import OrderSummary from "../components/OrderSummary";
import GiftCouponCard from "../components/GiftCouponCard";

const CartPage = () => {
	const {
		cart,
		savedForLater,
		moveToCartFromSaved,
		removeSavedItem,
		syncCartNow,
		lastSyncedAt,
	} = useCartStore();
	const { user } = useUserStore();
	const { country } = useStorefrontStore();

	return (
		<div className='bg-[#F7F8FA] min-h-screen py-8 md:py-12'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				{/* Header + Cross-Device Sync Bar */}
				<div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-6 border-b border-[#E5E7EB]'>
					<div>
						<h1 className='font-display text-4xl font-extrabold uppercase text-[#0D1012]'>
							Shopping Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
						</h1>
						<p className='text-xs text-[#767A7F] mt-1'>
							Synced across devices & tabs · Last synced {new Date(lastSyncedAt).toLocaleTimeString()}
						</p>
					</div>

					<button
						type='button'
						onClick={() => syncCartNow(user?._id)}
						className='inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#E5E7EB] hover:border-[#0D1012] rounded text-xs font-bold uppercase tracking-wider text-[#0D1012]'
					>
						<RefreshCw className='w-3.5 h-3.5 text-[#007DB5]' /> Sync Cart Across Devices
					</button>
				</div>

				<div className='lg:grid lg:grid-cols-12 lg:gap-8 items-start'>
					<div className='lg:col-span-8 space-y-4'>
						{cart.length === 0 ? (
							<div className='bg-white border border-[#E5E7EB] rounded-lg p-12 text-center space-y-3'>
								<ShoppingBag className='w-12 h-12 text-[#767A7F] mx-auto' />
								<h2 className='font-display text-2xl font-bold uppercase text-[#0D1012]'>Your bag is empty</h2>
								<p className='text-sm text-[#767A7F]'>Add items from the catalog or restore items saved for later.</p>
								<Link
									to='/shop'
									className='inline-flex items-center gap-2 mt-2 px-6 py-3 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-bold uppercase tracking-widest rounded'
								>
									Explore Storefront <ArrowRight className='w-4 h-4' />
								</Link>
							</div>
						) : (
							cart.map((item) => <CartItem key={item.lineId || item._id} item={item} />)
						)}

						{/* Saved For Later Section */}
						{savedForLater.length > 0 && (
							<section className='mt-8 bg-white border border-[#E5E7EB] rounded-lg p-5 space-y-4'>
								<div className='flex items-center gap-2'>
									<Bookmark className='w-4 h-4 text-[#007DB5]' />
									<h2 className='font-display text-xl font-extrabold uppercase text-[#0D1012]'>
										Saved For Later ({savedForLater.length})
									</h2>
								</div>
								<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
									{savedForLater.map((item) => {
										const lid = item.lineId || item._id;
										return (
											<div key={lid} className='flex gap-3 p-3 border border-[#E5E7EB] rounded-lg'>
												<img src={item.image} alt={item.name} className='w-16 h-20 object-cover rounded' />
												<div className='flex-1 min-w-0'>
													<p className='text-xs font-bold text-[#0D1012] truncate'>{item.name}</p>
													<p className='text-[11px] text-[#767A7F]'>
														{item.selectedColor} · {item.selectedSize}
													</p>
													<p className='text-xs font-extrabold mt-1'>{formatPrice(item.price, country)}</p>
													<div className='flex gap-3 mt-2 text-[11px] font-bold'>
														<button
															type='button'
															onClick={() => moveToCartFromSaved(lid)}
															className='text-[#007DB5] hover:underline'
														>
															Move to Bag
														</button>
														<button
															type='button'
															onClick={() => removeSavedItem(lid)}
															className='text-[#BF2E35] hover:underline'
														>
															Remove
														</button>
													</div>
												</div>
											</div>
										);
									})}
								</div>
							</section>
						)}

						<PeopleAlsoBought />
					</div>

					{cart.length > 0 && (
						<div className='lg:col-span-4 space-y-4 mt-8 lg:mt-0 sticky top-28'>
							<OrderSummary />
							<GiftCouponCard />
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default CartPage;
