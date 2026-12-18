import { Link } from "react-router-dom";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { FlaskConical } from "lucide-react";

const Footer = () => {
	const { abVariant, setAbVariant, abMetrics } = useStorefrontStore();

	return (
		<footer className='bg-[#0D1012] text-white border-t border-white/10 mt-16'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
				<div className='grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10'>
					<div className='space-y-3'>
						<h3 className='font-display text-2xl font-extrabold uppercase tracking-tight'>STRIDE</h3>
						<p className='text-xs text-[#767A7F] leading-relaxed'>
							High-contrast athletic & lifestyle merchandising engineered for speed, precision fit, and global delivery.
						</p>
					</div>

					<div>
						<h4 className='text-xs font-bold uppercase tracking-widest mb-3 text-white'>Shop</h4>
						<ul className='space-y-2 text-xs text-[#767A7F]'>
							<li><Link to='/shop' className='hover:text-white'>All Products</Link></li>
							<li><Link to='/category/sneakers' className='hover:text-white'>Sneakers</Link></li>
							<li><Link to='/category/running-shoes' className='hover:text-white'>Running Shoes</Link></li>
							<li><Link to='/category/jackets' className='hover:text-white'>Jackets & Shells</Link></li>
						</ul>
					</div>

					<div>
						<h4 className='text-xs font-bold uppercase tracking-widest mb-3 text-white'>Customer</h4>
						<ul className='space-y-2 text-xs text-[#767A7F]'>
							<li><Link to='/account' className='hover:text-white'>Account & Loyalty</Link></li>
							<li><Link to='/wishlist' className='hover:text-white'>Saved Wishlists</Link></li>
							<li><Link to='/cart' className='hover:text-white'>Bag & Cross-Device Sync</Link></li>
							<li><Link to='/secret-dashboard' className='hover:text-white'>Admin Studio</Link></li>
						</ul>
					</div>

					{/* Interactive A/B Testing Experiment Control */}
					<div className='bg-white/5 border border-white/10 rounded-lg p-4 space-y-2.5'>
						<div className='flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#007DB5]'>
							<FlaskConical className='w-3.5 h-3.5' />
							<span>Live A/B Experiment</span>
						</div>
						<p className='text-[11px] text-[#767A7F]'>
							Active Layout: <strong className='text-white'>Variant {abVariant}</strong> (
							{abMetrics[abVariant]?.conversions || 0} conv / {abMetrics[abVariant]?.impressions || 0} views)
						</p>
						<div className='flex gap-2'>
							<button
								type='button'
								onClick={() => setAbVariant("A")}
								className={`flex-1 py-1.5 text-xs font-bold rounded transition-colors ${
									abVariant === "A" ? "btn-on-dark bg-white text-[#0D1012]" : "bg-white/10 text-white hover:bg-white/20"
								}`}
							>
								Variant A
							</button>
							<button
								type='button'
								onClick={() => setAbVariant("B")}
								className={`flex-1 py-1.5 text-xs font-bold rounded transition-colors ${
									abVariant === "B" ? "bg-[#007DB5] text-white" : "bg-white/10 text-white hover:bg-white/20"
								}`}
							>
								Variant B
							</button>
						</div>
					</div>
				</div>

				<div className='pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#767A7F]'>
					<p>© 2026 STRIDE Commerce. All rights reserved.</p>
					<p>Keyboard accessible · Screen-reader ready · Plaak & SN Skandia Typography</p>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
