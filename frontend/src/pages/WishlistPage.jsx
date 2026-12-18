import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
	Heart,
	ShoppingBag,
	Trash,
	FolderPlus,
	Share2,
	Bell,
	TrendingDown,
	PackageCheck,
	ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { useWishlistStore } from "../stores/useWishlistStore";
import { useProductStore } from "../stores/useProductStore";
import { useCartStore } from "../stores/useCartStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { formatPrice } from "../lib/currency";
import LazyImage from "../components/LazyImage";

const WishlistPage = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const sharedIdsParam = searchParams.get("shared");

	const {
		items,
		collections,
		removeFromWishlist,
		createCollection,
		moveToCollection,
		toggleAlert,
		triggerDemoPriceDrop,
	} = useWishlistStore();
	const { products } = useProductStore();
	const { addToCart } = useCartStore();
	const { country } = useStorefrontStore();

	const [activeCollection, setActiveCollection] = useState("ALL");
	const [newListName, setNewListName] = useState("");

	const enrichedItems = useMemo(() => {
		if (sharedIdsParam) {
			const ids = sharedIdsParam.split(",");
			return products
				.filter((p) => ids.includes(p._id))
				.map((p) => ({
					productId: p._id,
					collection: "Shared Wishlist",
					preferredColor: p.colors?.[0]?.name || "Black",
					preferredSize: p.sizes?.[0] || "M",
					product: p,
				}));
		}

		return items
			.map((entry) => ({
				...entry,
				product: products.find((p) => p._id === entry.productId),
			}))
			.filter((entry) => Boolean(entry.product));
	}, [items, products, sharedIdsParam]);

	const visibleItems = useMemo(() => {
		if (sharedIdsParam || activeCollection === "ALL") return enrichedItems;
		return enrichedItems.filter((i) => i.collection === activeCollection);
	}, [enrichedItems, activeCollection, sharedIdsParam]);

	const handleCreateCollection = (e) => {
		e.preventDefault();
		if (!newListName.trim()) return;
		createCollection(newListName);
		setActiveCollection(newListName.trim());
		setNewListName("");
	};

	const handleShareWishlist = async () => {
		const ids = visibleItems.map((i) => i.productId).join(",");
		if (!ids) {
			toast.error("Add items to share this wishlist");
			return;
		}
		const shareUrl = `${window.location.origin}/wishlist?shared=${encodeURIComponent(ids)}`;
		try {
			await navigator.clipboard.writeText(shareUrl);
			toast.success("Shareable wishlist link copied to clipboard!");
		} catch {
			toast.success("Share link ready in URL bar");
		}
		setSearchParams({ shared: ids });
	};

	const handleMoveToCart = async (entry) => {
		const ok = await addToCart(entry.product, {
			color: entry.preferredColor,
			size: entry.preferredSize,
			quantity: 1,
		});
		if (ok && !sharedIdsParam) {
			removeFromWishlist(entry.productId);
		}
	};

	return (
		<div className='bg-[#F7F8FA] min-h-screen py-10'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8'>
				{/* Header */}
				<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB]'>
					<div>
						<p className='text-xs font-bold uppercase tracking-[0.16em] text-[#007DB5]'>
							{sharedIdsParam ? "Shared Collection Preview" : "Saved Collections & Alerts"}
						</p>
						<h1 className='font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#0D1012] mt-1'>
							{sharedIdsParam ? "Shared Wishlist" : "My Wishlists"}
						</h1>
					</div>

					<div className='flex flex-wrap gap-2'>
						{sharedIdsParam ? (
							<button
								type='button'
								onClick={() => setSearchParams({})}
								className='px-4 py-2 bg-[#0D1012] text-white text-xs font-bold uppercase tracking-wider rounded'
							>
								Back to My Wishlists
							</button>
						) : (
							<button
								type='button'
								onClick={handleShareWishlist}
								className='inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E5E7EB] hover:border-[#0D1012] text-[#0D1012] text-xs font-bold uppercase tracking-wider rounded'
							>
								<Share2 className='w-3.5 h-3.5 text-[#007DB5]' /> Share Wishlist
							</button>
						)}
					</div>
				</div>

				{/* Collection Organizer Bar */}
				{!sharedIdsParam && (
					<div className='flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-[#E5E7EB]'>
						<div className='flex flex-wrap gap-2'>
							<button
								type='button'
								onClick={() => setActiveCollection("ALL")}
								className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded ${
									activeCollection === "ALL"
										? "bg-[#0D1012] text-white"
										: "bg-[#F7F8FA] text-[#767A7F] hover:text-[#0D1012]"
								}`}
							>
								All ({enrichedItems.length})
							</button>
							{collections.map((col) => {
								const count = enrichedItems.filter((i) => i.collection === col).length;
								return (
									<button
										key={col}
										type='button'
										onClick={() => setActiveCollection(col)}
										className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded ${
											activeCollection === col
												? "bg-[#0D1012] text-white"
												: "bg-[#F7F8FA] text-[#767A7F] hover:text-[#0D1012]"
										}`}
									>
										{col} ({count})
									</button>
								);
							})}
						</div>

						<form onSubmit={handleCreateCollection} className='flex gap-2'>
							<input
								type='text'
								value={newListName}
								onChange={(e) => setNewListName(e.target.value)}
								placeholder='New list name...'
								className='px-3 py-1.5 text-xs border border-[#E5E7EB] rounded focus:border-[#0D1012] focus:outline-none'
							/>
							<button
								type='submit'
								className='inline-flex items-center gap-1 px-3 py-1.5 bg-[#0D1012] text-white text-xs font-bold uppercase tracking-wider rounded hover:bg-[#007DB5]'
							>
								<FolderPlus className='w-3.5 h-3.5' /> Create List
							</button>
						</form>
					</div>
				)}

				{/* Wishlist Grid */}
				{visibleItems.length === 0 ? (
					<div className='bg-white border border-[#E5E7EB] rounded-lg p-14 text-center space-y-3'>
						<Heart className='w-12 h-12 text-[#767A7F] mx-auto' />
						<h2 className='font-display text-2xl font-bold uppercase text-[#0D1012]'>No items saved here</h2>
						<p className='text-sm text-[#767A7F]'>
							Tap the heart icon on any product to organize drops and enable price-drop alerts.
						</p>
						<Link
							to='/shop'
							className='inline-flex items-center gap-2 mt-2 px-6 py-3 bg-[#0D1012] text-white text-xs font-bold uppercase tracking-widest rounded hover:bg-[#007DB5]'
						>
							Browse Products <ArrowRight className='w-4 h-4' />
						</Link>
					</div>
				) : (
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
						{visibleItems.map((entry) => {
							const p = entry.product;
							const priceDropped = entry.savedPrice && p.price < entry.savedPrice;
							return (
								<article
									key={entry.productId}
									className='bg-white border border-[#E5E7EB] rounded-lg overflow-hidden flex flex-col justify-between shadow-xs'
								>
									<div>
										<div className='relative aspect-[4/3] bg-[#F7F8FA]'>
											<Link to={`/product/${p._id}`} className='block w-full h-full'>
												<LazyImage
													src={p.colors?.[0]?.image || p.image}
													alt={p.name}
													className='w-full h-full object-cover'
												/>
											</Link>
											{priceDropped && (
												<span className='absolute top-3 left-3 px-2.5 py-1 bg-[#BF2E35] text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1'>
													<TrendingDown className='w-3 h-3' /> Price Dropped!
												</span>
											)}
											{!sharedIdsParam && (
												<button
													type='button'
													onClick={() => removeFromWishlist(p._id)}
													aria-label={`Remove ${p.name} from wishlist`}
													className='absolute top-3 right-3 p-2 bg-white rounded-full border border-[#E5E7EB] text-[#767A7F] hover:text-[#BF2E35]'
												>
													<Trash className='w-4 h-4' />
												</button>
											)}
										</div>

										<div className='p-4 space-y-2'>
											<div className='flex justify-between items-center text-[11px] font-bold uppercase text-[#767A7F]'>
												<span>{p.brand}</span>
												<span>
													{entry.preferredColor} · {entry.preferredSize}
												</span>
											</div>
											<Link
												to={`/product/${p._id}`}
												className='block font-bold text-base text-[#0D1012] hover:text-[#007DB5]'
											>
												{p.name}
											</Link>
											<div className='flex items-baseline gap-2'>
												<span className='text-lg font-extrabold text-[#0D1012]'>
													{formatPrice(p.price, country)}
												</span>
												{p.originalPrice > p.price && (
													<span className='text-xs text-[#767A7F] line-through'>
														{formatPrice(p.originalPrice, country)}
													</span>
												)}
											</div>

											{!sharedIdsParam && (
												<div className='pt-2 space-y-2 border-t border-[#E5E7EB]'>
													<label className='flex items-center justify-between text-xs'>
														<span className='text-[#767A7F]'>Collection:</span>
														<select
															value={entry.collection}
															onChange={(e) => moveToCollection(p._id, e.target.value)}
															className='px-2 py-1 border border-[#E5E7EB] rounded text-xs font-semibold bg-[#F7F8FA]'
														>
															{collections.map((c) => (
																<option key={c} value={c}>
																	{c}
																</option>
															))}
														</select>
													</label>

													<div className='flex flex-wrap gap-2 text-[11px]'>
														<button
															type='button'
															onClick={() => toggleAlert(p._id, "notifyPriceDrop", p.name)}
															className={`flex-1 py-1.5 px-2 rounded border font-semibold inline-flex items-center justify-center gap-1 ${
																entry.notifyPriceDrop
																	? "bg-[#007DB5]/10 border-[#007DB5] text-[#007DB5]"
																	: "border-[#E5E7EB] text-[#767A7F]"
															}`}
														>
															<Bell className='w-3 h-3' /> Price Drop
														</button>
														<button
															type='button'
															onClick={() => toggleAlert(p._id, "notifyBackInStock", p.name)}
															className={`flex-1 py-1.5 px-2 rounded border font-semibold inline-flex items-center justify-center gap-1 ${
																entry.notifyBackInStock
																	? "bg-[#0D1012] border-[#0D1012] text-white"
																	: "border-[#E5E7EB] text-[#767A7F]"
															}`}
														>
															<PackageCheck className='w-3 h-3' /> Restock
														</button>
													</div>

													<button
														type='button'
														onClick={() => triggerDemoPriceDrop(p)}
														className='text-[11px] text-[#007DB5] hover:underline'
													>
														Test price-drop notification
													</button>
												</div>
											)}
										</div>
									</div>

									<div className='p-4 pt-0'>
										<button
											type='button'
											onClick={() => handleMoveToCart(entry)}
											className='w-full py-2.5 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-colors'
										>
											<ShoppingBag className='w-4 h-4' /> Move to Cart
										</button>
									</div>
								</article>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
};

export default WishlistPage;
