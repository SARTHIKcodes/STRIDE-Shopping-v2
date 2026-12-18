import LocalProductTools from "../discovery/LocalProductTools";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
	Star,
	Heart,
	ShoppingBag,
	Zap,
	Ruler,
	Truck,
	ShieldCheck,
	RotateCcw,
	CheckCircle2,
	Bell,
	MessageSquare,
	Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import { useProductStore } from "../stores/useProductStore";
import { useCartStore } from "../stores/useCartStore";
import { useWishlistStore } from "../stores/useWishlistStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { useUserStore } from "../stores/useUserStore";
import { COUNTRIES, formatPrice } from "../lib/currency";
import ProductMediaViewer from "../components/ProductMediaViewer";
import SizeGuideModal from "../components/SizeGuideModal";
import ProductCard from "../components/ProductCard";

const ProductDetailPage = () => {
	const { id } = useParams();
	const navigate = useNavigate();

	const { products, getProductById, addReview, addQuestion, fetchAllProducts } = useProductStore();
	const { addToCart } = useCartStore();
	const { isInWishlist, toggleWishlist, toggleAlert } = useWishlistStore();
	const { country, trackProductView } = useStorefrontStore();
	const { user } = useUserStore();

	useEffect(() => {
		fetchAllProducts();
	}, [fetchAllProducts]);

	const product = getProductById(id) || products[0];

	const [selectedColor, setSelectedColor] = useState(product?.colors?.[0]?.name || "Black");
	const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || "M");
	const [quantity, setQuantity] = useState(1);
	const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

	// Delivery Availability Check
	const [postalCode, setPostalCode] = useState("");
	const [deliveryResult, setDeliveryResult] = useState(null);

	// Confidence tabs / accordions
	const [infoTab, setInfoTab] = useState("specs"); // "specs" | "shipping" | "returns" | "warranty"

	// Review Form
	const [reviewTitle, setReviewTitle] = useState("");
	const [reviewComment, setReviewComment] = useState("");
	const [reviewRating, setReviewRating] = useState(5);
	const [reviewPhoto, setReviewPhoto] = useState("");

	// Q&A Form
	const [questionText, setQuestionText] = useState("");

	const productId = product?._id;

	useEffect(() => {
		if (!productId) return;
		const curr = getProductById(productId);
		if (!curr) return;
		setSelectedColor(curr.colors?.[0]?.name || "Black");
		setSelectedSize(curr.sizes?.[0] || "M");
		setQuantity(1);
		setDeliveryResult(null);
		trackProductView(curr);
		window.scrollTo({ top: 0, behavior: "smooth" });
	}, [productId, getProductById, trackProductView]);

	const countryCfg = COUNTRIES[country] || COUNTRIES.IN;

	const relatedProducts = useMemo(() => {
		if (!product) return [];
		return products.filter((p) => p._id !== product._id && p.category === product.category).slice(0, 4);
	}, [products, product]);

	if (!product) {
		return (
			<div className='max-w-7xl mx-auto px-4 py-20 text-center'>
				<h1 className='font-display text-3xl font-bold uppercase'>Product Not Found</h1>
				<Link to='/shop' className='inline-block mt-4 text-sm text-[#007DB5] underline'>
					Return to Catalog
				</Link>
			</div>
		);
	}

	const activeColorObj = product.colors?.find((c) => c.name === selectedColor) || product.colors?.[0];
	const stockKey = `${selectedColor}-${selectedSize}`;
	const variantStock = product.stockByVariant?.[stockKey] ?? 10;
	const wishlisted = isInWishlist(product._id);
	const isFootwear = product.category === "sneakers" || product.category === "running-shoes";

	const handleCheckDelivery = (e) => {
		e.preventDefault();
		const code = postalCode.trim();
		if (!countryCfg.postalRegex.test(code)) {
			toast.error(`Please enter a valid ${countryCfg.name} ${countryCfg.postalLabel}`);
			return;
		}
		const minDate = new Date(Date.now() + countryCfg.deliveryDays[0] * 86400000);
		const maxDate = new Date(Date.now() + countryCfg.deliveryDays[1] * 86400000);
		const fmt = (d) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
		setDeliveryResult({
			available: true,
			window: `${fmt(minDate)} – ${fmt(maxDate)}`,
			codEligible: country === "IN",
		});
	};

	const handleReviewPhotoUpload = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onloadend = () => setReviewPhoto(reader.result);
		reader.readAsDataURL(file);
	};

	const handleReviewSubmit = (e) => {
		e.preventDefault();
		if (!reviewComment.trim()) return;
		addReview(product._id, {
			author: user?.name || "Verified Buyer",
			rating: reviewRating,
			title: reviewTitle.trim() || "Great quality & fit",
			comment: reviewComment.trim(),
			photos: reviewPhoto ? [reviewPhoto] : [],
		});
		setReviewTitle("");
		setReviewComment("");
		setReviewPhoto("");
	};

	const handleQuestionSubmit = (e) => {
		e.preventDefault();
		if (!questionText.trim()) return;
		addQuestion(product._id, questionText.trim(), user?.name);
		setQuestionText("");
	};

	return (
		<div className='bg-white text-[#0D1012]'>
			{/* Breadcrumbs */}
			<div className='bg-[#F7F8FA] border-b border-[#E5E7EB]'>
				<nav
					aria-label='Breadcrumb'
					className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-[#767A7F] flex items-center gap-2'
				>
					<Link to='/' className='hover:text-[#0D1012]'>Home</Link>
					<span>/</span>
					<Link to={`/category/${product.category}`} className='capitalize hover:text-[#0D1012]'>
						{product.category.replace("-", " ")}
					</Link>
					<span>/</span>
					<span className='text-[#0D1012] font-semibold truncate'>{product.name}</span>
				</nav>
			</div>

			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12'>
				{/* Main Two-Column PDP Grid */}
				<div className='grid grid-cols-1 lg:grid-cols-12 gap-10'>
					{/* Left: Media Viewer */}
					<div className='lg:col-span-6'>
						<ProductMediaViewer product={product} activeColorObj={activeColorObj} />
					</div>

					{/* Right: Product Info & Shopping Controls */}
					<div className='lg:col-span-6 space-y-6'>
						<div>
							<div className='flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-widest text-[#767A7F]'>
								<span>
									{product.brand} · {product.gender} · {product.category.replace("-", " ")}
								</span>
								<span className='font-mono'>SKU: {product.sku}</span>
							</div>

							<h1 className='font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#0D1012] mt-2'>
								{product.name}
							</h1>

							<div className='flex items-center gap-4 mt-3'>
								<a href='#reviews-section' className='flex items-center gap-1.5 text-sm font-bold hover:text-[#007DB5]'>
									<div className='flex text-[#0D1012]'>
										{Array.from({ length: 5 }).map((_, i) => (
											<Star
												key={i}
												className={`w-4 h-4 ${i < Math.round(product.rating) ? "fill-[#0D1012]" : "text-[#D1D5DB]"}`}
											/>
										))}
									</div>
									<span>{product.rating}</span>
									<span className='text-[#767A7F] font-normal'>({product.reviewCount} reviews)</span>
								</a>

								<span
									className={`px-2.5 py-0.5 text-xs font-bold rounded ${
										variantStock === 0
											? "bg-[#BF2E35]/10 text-[#BF2E35]"
											: variantStock <= 3
											? "bg-[#007DB5]/10 text-[#007DB5]"
											: "bg-[#F7F8FA] text-[#0D1012]"
									}`}
								>
									{variantStock === 0
										? "Out of Stock"
										: variantStock <= 3
										? `Low Stock · Only ${variantStock} left`
										: `In Stock (${variantStock} available)`}
								</span>
							</div>
						</div>

						{/* Pricing & Tax Information */}
						<div className='p-4 bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg'>
							<div className='flex items-baseline gap-3'>
								<span className='font-display text-3xl sm:text-4xl font-extrabold text-[#0D1012]'>
									{formatPrice(product.price, country)}
								</span>
								{product.originalPrice > product.price && (
									<>
										<span className='text-lg text-[#767A7F] line-through'>
											{formatPrice(product.originalPrice, country)}
										</span>
										<span className='px-2 py-0.5 bg-[#BF2E35] text-white text-xs font-bold uppercase'>
											Save {product.discountPercent}%
										</span>
									</>
								)}
							</div>
							<p className='text-xs text-[#767A7F] mt-1'>
								{countryCfg.taxLabel} · Earn{" "}
								<strong className='text-[#0D1012]'>{Math.round(product.price / 20)} Loyalty Points</strong> with this order
							</p>
						</div>

						<p className='text-sm text-[#0D1012]/85 leading-relaxed'>{product.description}</p>

						{/* Color Selection */}
						{product.colors?.length > 0 && (
							<div>
								<p className='text-xs font-bold uppercase tracking-wider mb-2.5'>
									Colorway: <span className='text-[#767A7F]'>{selectedColor}</span>
								</p>
								<div className='flex flex-wrap gap-3'>
									{product.colors.map((c) => (
										<button
											key={c.name}
											type='button'
											onClick={() => setSelectedColor(c.name)}
											aria-pressed={selectedColor === c.name}
											className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
												selectedColor === c.name
													? "border-[#0D1012] bg-[#0D1012] text-white"
													: "border-[#E5E7EB] bg-white text-[#0D1012] hover:border-[#0D1012]"
											}`}
										>
											<span
												className='w-3.5 h-3.5 rounded-full border border-black/20'
												style={{ backgroundColor: c.hex }}
											/>
											{c.name}
										</button>
									))}
								</div>
							</div>
						)}

						{/* Size Selection + Size Guide */}
						{product.sizes?.length > 0 && (
							<div>
								<div className='flex items-center justify-between mb-2.5'>
									<span className='text-xs font-bold uppercase tracking-wider'>
										Select Size: <span className='text-[#767A7F]'>{selectedSize}</span>
									</span>
									<button
										type='button'
										onClick={() => setSizeGuideOpen(true)}
										className='inline-flex items-center gap-1 text-xs font-bold text-[#007DB5] hover:underline'
									>
										<Ruler className='w-3.5 h-3.5' /> Size Guide
									</button>
								</div>
								<div className='grid grid-cols-4 sm:grid-cols-6 gap-2'>
									{product.sizes.map((sz) => {
										const szStock = product.stockByVariant?.[`${selectedColor}-${sz}`] ?? 10;
										return (
											<button
												key={sz}
												type='button'
												onClick={() => {
													setSelectedSize(sz);
													setQuantity(1);
												}}
												aria-pressed={selectedSize === sz}
												className={`py-2.5 text-xs font-bold rounded border transition-colors ${
													selectedSize === sz
														? "bg-[#0D1012] text-white border-[#0D1012]"
														: szStock === 0
														? "bg-[#F7F8FA] text-[#767A7F] border-[#E5E7EB] line-through"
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

						{/* Quantity + Primary CTAs */}
						<div className='space-y-3 pt-2'>
							<div className='flex items-center gap-3'>
								<div className='inline-flex items-center border border-[#E5E7EB] rounded h-12'>
									<button
										type='button'
										onClick={() => setQuantity((q) => Math.max(1, q - 1))}
										className='px-4 h-full font-bold hover:bg-[#F7F8FA]'
										aria-label='Decrease quantity'
									>
										-
									</button>
									<span className='px-4 text-sm font-bold' aria-live='polite'>
										{quantity}
									</span>
									<button
										type='button'
										onClick={() => setQuantity((q) => Math.min(Math.max(1, variantStock), q + 1))}
										className='px-4 h-full font-bold hover:bg-[#F7F8FA]'
										aria-label='Increase quantity'
									>
										+
									</button>
								</div>

								<button
									type='button'
									disabled={variantStock === 0}
									onClick={() => addToCart(product, { color: selectedColor, size: selectedSize, quantity })}
									className='flex-1 h-12 bg-[#0D1012] hover:bg-[#007DB5] disabled:bg-[#767A7F] text-white text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center gap-2 transition-colors'
								>
									<ShoppingBag className='w-4 h-4' />
									{variantStock === 0 ? "Out of Stock" : "Add to Cart"}
								</button>

								<button
									type='button'
									onClick={() =>
										toggleWishlist(product, {
											color: selectedColor,
											size: selectedSize,
											notifyBackInStock: variantStock === 0,
										})
									}
									aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
									className='h-12 w-12 border border-[#E5E7EB] hover:border-[#0D1012] rounded flex items-center justify-center'
								>
									<Heart className={`w-5 h-5 ${wishlisted ? "fill-[#BF2E35] text-[#BF2E35]" : ""}`} />
								</button>
							</div>

							<div className='flex gap-3'>
								<button
									type='button'
									disabled={variantStock === 0}
									onClick={async () => {
										const ok = await addToCart(product, {
											color: selectedColor,
											size: selectedSize,
											quantity,
										});
										if (ok) navigate("/cart");
									}}
									className='flex-1 h-11 border-2 border-[#0D1012] hover:bg-[#0D1012] hover:text-white disabled:opacity-40 text-[#0D1012] text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center gap-2 transition-colors'
								>
									<Zap className='w-4 h-4' /> Buy Now
								</button>

								{variantStock === 0 && (
									<button
										type='button'
										onClick={() => {
											if (!wishlisted) {
												toggleWishlist(product, {
													color: selectedColor,
													size: selectedSize,
													notifyBackInStock: true,
												});
											} else {
												toggleAlert(product._id, "notifyBackInStock", product.name);
											}
										}}
										className='flex-1 h-11 bg-[#007DB5] text-white text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2'
									>
										<Bell className='w-4 h-4' /> Notify Back In Stock
									</button>
								)}
							</div>
						</div>

						{/* Delivery Availability Check */}
						<div className='p-4 border border-[#E5E7EB] rounded-lg space-y-2.5'>
							<div className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider'>
								<Truck className='w-4 h-4 text-[#007DB5]' />
								<span>Check Delivery & Estimated Arrival ({countryCfg.name})</span>
							</div>
							<form onSubmit={handleCheckDelivery} className='flex gap-2'>
								<input
									type='text'
									value={postalCode}
									onChange={(e) => setPostalCode(e.target.value)}
									placeholder={countryCfg.postalPlaceholder}
									aria-label={countryCfg.postalLabel}
									className='flex-1 px-3 py-2 text-xs border border-[#E5E7EB] rounded focus:border-[#0D1012] focus:outline-none'
								/>
								<button
									type='submit'
									className='px-4 py-2 bg-[#0D1012] text-white text-xs font-bold uppercase tracking-wider rounded hover:bg-[#007DB5] transition-colors'
								>
									Check
								</button>
							</form>
							{deliveryResult && (
								<div className='text-xs text-[#0D1012] bg-[#F7F8FA] p-2.5 rounded flex items-start gap-2'>
									<CheckCircle2 className='w-4 h-4 text-[#007DB5] shrink-0 mt-0.5' />
									<div>
										<p className='font-semibold'>
											Estimated delivery: <span className='text-[#007DB5]'>{deliveryResult.window}</span>
										</p>
										<p className='text-[#767A7F]'>
											Express Courier Available · {deliveryResult.codEligible ? "Pay on Delivery Eligible" : "Tracked Air Dispatch"}
										</p>
									</div>
								</div>
							)}
						</div>

						{/* Specifications, Shipping, Returns, Authenticity Tabs */}
						<div className='border border-[#E5E7EB] rounded-lg overflow-hidden'>
							<div className='flex border-b border-[#E5E7EB] bg-[#F7F8FA] text-xs font-bold uppercase'>
								{[
									{ id: "specs", label: "Specs & Materials" },
									{ id: "shipping", label: "Shipping" },
									{ id: "returns", label: "Returns" },
									{ id: "warranty", label: "Authenticity" },
								].map((t) => (
									<button
										key={t.id}
										type='button'
										onClick={() => setInfoTab(t.id)}
										className={`flex-1 py-2.5 px-2 text-center border-b-2 transition-colors ${
											infoTab === t.id
												? "border-[#0D1012] text-[#0D1012] bg-white"
												: "border-transparent text-[#767A7F] hover:text-[#0D1012]"
										}`}
									>
										{t.label}
									</button>
								))}
							</div>

							<div className='p-4 text-xs space-y-2.5'>
								{infoTab === "specs" && (
									<>
										<p className='text-[#0D1012]'>
											<strong>Materials:</strong> {product.materials}
										</p>
										<dl className='divide-y divide-[#E5E7EB]'>
											{(product.specifications || []).map((s) => (
												<div key={s.label} className='py-1.5 flex justify-between'>
													<dt className='text-[#767A7F]'>{s.label}</dt>
													<dd className='font-semibold text-[#0D1012]'>{s.value}</dd>
												</div>
											))}
										</dl>
									</>
								)}
								{infoTab === "shipping" && (
									<p className='text-[#767A7F] leading-relaxed'>
										Orders ship within 24 hours from our regional fulfillment hub. Free standard delivery over{" "}
										{countryCfg.symbol}
										{countryCfg.freeShippingThreshold.toLocaleString()} ({countryCfg.deliveryDays[0]}–{countryCfg.deliveryDays[1]} business days).
									</p>
								)}
								{infoTab === "returns" && (
									<div className='flex items-start gap-2.5 text-[#767A7F]'>
										<RotateCcw className='w-4 h-4 text-[#0D1012] shrink-0 mt-0.5' />
										<p className='leading-relaxed'>
											30-day complimentary returns and instant size exchanges on unworn items with original tags and packaging. Refunds process within 48 hours of pickup.
										</p>
									</div>
								)}
								{infoTab === "warranty" && (
									<div className='flex items-start gap-2.5 text-[#767A7F]'>
										<ShieldCheck className='w-4 h-4 text-[#007DB5] shrink-0 mt-0.5' />
										<div className='space-y-1'>
											<p className='text-[#0D1012] font-semibold'>{product.warranty}</p>
											<p>
												Verified Authentic Batch ID: <span className='font-mono text-[#0D1012]'>{product.authenticityCode}</span>
											</p>
										</div>
									</div>
								)}
							</div>
						</div>
					</div>
				</div>

				{/* Customer Confidence: Reviews & Q&A */}
				<LocalProductTools key={product._id} product={product} />
                <section id='reviews-section' className='mt-16 pt-12 border-t border-[#E5E7EB] grid grid-cols-1 lg:grid-cols-12 gap-10'>
					{/* Reviews Column */}
					<div className='lg:col-span-7 space-y-6'>
						<div className='flex flex-wrap items-end justify-between gap-4'>
							<div>
								<p className='text-xs font-bold uppercase tracking-widest text-[#007DB5]'>Customer Confidence</p>
								<h2 className='font-display text-3xl font-extrabold uppercase text-[#0D1012] mt-1'>
									Verified Reviews ({product.reviewCount})
								</h2>
							</div>
							<div className='flex items-center gap-2'>
								<span className='font-display text-4xl font-extrabold'>{product.rating}</span>
								<span className='text-xs text-[#767A7F]'>out of 5</span>
							</div>
						</div>

						{/* Write a Review Form */}
						<form onSubmit={handleReviewSubmit} className='p-5 bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg space-y-3'>
							<h3 className='text-sm font-bold uppercase tracking-wider'>Write a Review</h3>
							<div className='flex items-center gap-2'>
								<span className='text-xs text-[#767A7F]'>Rating:</span>
								{[1, 2, 3, 4, 5].map((r) => (
									<button
										key={r}
										type='button'
										onClick={() => setReviewRating(r)}
										aria-label={`Rate ${r} stars`}
									>
										<Star className={`w-4 h-4 ${r <= reviewRating ? "fill-[#0D1012] text-[#0D1012]" : "text-[#D1D5DB]"}`} />
									</button>
								))}
							</div>
							<input
								type='text'
								value={reviewTitle}
								onChange={(e) => setReviewTitle(e.target.value)}
								placeholder='Headline (e.g. Great arch support)'
								className='w-full px-3 py-2 text-xs bg-white border border-[#E5E7EB] rounded'
							/>
							<textarea
								rows={2}
								value={reviewComment}
								onChange={(e) => setReviewComment(e.target.value)}
								placeholder='Share fit, comfort, and material feedback...'
								required
								className='w-full px-3 py-2 text-xs bg-white border border-[#E5E7EB] rounded'
							/>
							<div className='flex flex-wrap items-center justify-between gap-3'>
								<label className='inline-flex items-center gap-1.5 text-xs font-semibold text-[#007DB5] cursor-pointer'>
									<Upload className='w-3.5 h-3.5' />
									<span>{reviewPhoto ? "Photo attached" : "Upload customer photo"}</span>
									<input type='file' accept='image/*' onChange={handleReviewPhotoUpload} className='sr-only' />
								</label>
								<button
									type='submit'
									className='px-4 py-2 bg-[#0D1012] text-white text-xs font-bold uppercase tracking-wider rounded hover:bg-[#007DB5]'
								>
									Post Review
								</button>
							</div>
						</form>

						{/* Review List */}
						<div className='space-y-4'>
							{(product.reviews || []).length === 0 ? (
								<p className='text-sm text-[#767A7F]'>Be the first to share a detailed review for this model.</p>
							) : (
								product.reviews.map((rev) => (
									<article key={rev.id} className='p-4 border border-[#E5E7EB] rounded-lg space-y-2'>
										<div className='flex items-center justify-between gap-2'>
											<div className='flex items-center gap-2'>
												<span className='text-sm font-bold text-[#0D1012]'>{rev.author}</span>
												{rev.verified && (
													<span className='inline-flex items-center gap-1 px-2 py-0.5 bg-[#007DB5]/10 text-[#007DB5] text-[10px] font-bold uppercase rounded'>
														<CheckCircle2 className='w-3 h-3' /> Verified Purchase
													</span>
												)}
											</div>
											<span className='text-xs text-[#767A7F]'>{rev.date}</span>
										</div>
										<div className='flex text-[#0D1012]'>
											{Array.from({ length: 5 }).map((_, i) => (
												<Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-[#0D1012]" : "text-[#D1D5DB]"}`} />
											))}
										</div>
										<h4 className='text-sm font-bold'>{rev.title}</h4>
										<p className='text-xs text-[#767A7F] leading-relaxed'>{rev.comment}</p>
										{rev.photos?.length > 0 && (
											<div className='flex gap-2 pt-1'>
												{rev.photos.map((src, i) => (
													<img
														key={i}
														src={src}
														alt='Customer upload'
														className='w-16 h-16 object-cover rounded border border-[#E5E7EB]'
													/>
												))}
											</div>
										)}
									</article>
								))
							)}
						</div>
					</div>

					{/* Q&A Column */}
					<div className='lg:col-span-5 space-y-5'>
						<div>
							<p className='text-xs font-bold uppercase tracking-widest text-[#767A7F]'>Community & Specialists</p>
							<h2 className='font-display text-3xl font-extrabold uppercase text-[#0D1012] mt-1'>
								Questions & Answers
							</h2>
						</div>

						<form onSubmit={handleQuestionSubmit} className='flex gap-2'>
							<input
								type='text'
								value={questionText}
								onChange={(e) => setQuestionText(e.target.value)}
								placeholder='Ask about sizing, care, or fit...'
								aria-label='Ask a question about this product'
								className='flex-1 px-3 py-2 text-xs border border-[#E5E7EB] rounded focus:border-[#0D1012] focus:outline-none'
							/>
							<button
								type='submit'
								className='px-4 py-2 bg-[#0D1012] text-white text-xs font-bold uppercase tracking-wider rounded hover:bg-[#007DB5]'
							>
								Ask
							</button>
						</form>

						<div className='space-y-3'>
							{(product.qna || []).length === 0 ? (
								<p className='text-xs text-[#767A7F]'>No questions yet. Ask our product specialists above.</p>
							) : (
								product.qna.map((qa) => (
									<div key={qa.id} className='p-4 bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg space-y-1.5'>
										<p className='text-xs font-bold text-[#0D1012] flex items-start gap-1.5'>
											<MessageSquare className='w-3.5 h-3.5 text-[#007DB5] shrink-0 mt-0.5' />
											<span>Q: {qa.question}</span>
										</p>
										<p className='text-xs text-[#767A7F] pl-5'>A: {qa.answer}</p>
										<p className='text-[10px] text-[#767A7F] pl-5'>
											Asked by {qa.askedBy} · {qa.date}
										</p>
									</div>
								))
							)}
						</div>
					</div>
				</section>

				{/* Related Products */}
				{relatedProducts.length > 0 && (
					<section className='mt-16 pt-12 border-t border-[#E5E7EB]'>
						<h2 className='font-display text-3xl font-extrabold uppercase mb-6'>Similar Silhouettes</h2>
						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
							{relatedProducts.map((p) => (
								<ProductCard key={p._id} product={p} />
							))}
						</div>
					</section>
				)}
			</div>

			{sizeGuideOpen && (
				<SizeGuideModal isFootwear={isFootwear} onClose={() => setSizeGuideOpen(false)} />
			)}
		</div>
	);
};

export default ProductDetailPage;
