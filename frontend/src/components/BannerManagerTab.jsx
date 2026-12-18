import { useState } from "react";
import { Plus, Trash2, Eye, EyeOff, Globe, Clock, FlaskConical } from "lucide-react";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import toast from "react-hot-toast";

const BannerManagerTab = () => {
	const { banners, addBanner, toggleBannerActive, deleteBanner } = useStorefrontStore();

	const [form, setForm] = useState({
		title: "",
		subtitle: "",
		badge: "FLASH CAMPAIGN",
		ctaLabel: "Shop Now",
		ctaLink: "/shop",
		imageUrl: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1600&q=80",
		countries: "ALL",
		abVariant: "ALL",
		hoursDuration: 24,
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		if (!form.title.trim()) return;
		addBanner({
			title: form.title.trim(),
			subtitle: form.subtitle.trim() || "Limited release available across selected regions.",
			badge: form.badge.trim(),
			ctaLabel: form.ctaLabel.trim(),
			ctaLink: form.ctaLink.trim(),
			imageUrl: form.imageUrl.trim(),
			fallbackUrl: "/shoes.jpg",
			countries: form.countries === "ALL" ? ["ALL"] : [form.countries],
			abVariant: form.abVariant,
			countdownEnd: new Date(Date.now() + Number(form.hoursDuration || 24) * 3600 * 1000).toISOString(),
			active: true,
		});
		setForm({ ...form, title: "", subtitle: "" });
		toast.success("Dynamic banner published to storefront");
	};

	return (
		<div className='max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6'>
			{/* Create Banner Form */}
			<form
				onSubmit={handleSubmit}
				className='lg:col-span-5 bg-white border border-[#E5E7EB] rounded-lg p-5 space-y-3 h-fit'
			>
				<h2 className='font-display text-2xl font-extrabold uppercase text-[#0D1012]'>Create Campaign Banner</h2>

				<div>
					<label className='block text-xs font-bold uppercase mb-1'>Banner Headline</label>
					<input
						type='text'
						required
						value={form.title}
						onChange={(e) => setForm({ ...form, title: e.target.value })}
						placeholder='e.g. WINTER RUN ARCHIVE'
						className='w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded'
					/>
				</div>

				<div>
					<label className='block text-xs font-bold uppercase mb-1'>Subtitle</label>
					<textarea
						rows={2}
						value={form.subtitle}
						onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
						placeholder='Campaign copy...'
						className='w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded'
					/>
				</div>

				<div className='grid grid-cols-2 gap-2.5 text-xs'>
					<div>
						<label className='block font-bold uppercase mb-1'>Badge</label>
						<input
							type='text'
							value={form.badge}
							onChange={(e) => setForm({ ...form, badge: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						/>
					</div>
					<div>
						<label className='block font-bold uppercase mb-1'>CTA Label</label>
						<input
							type='text'
							value={form.ctaLabel}
							onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						/>
					</div>
					<div>
						<label className='block font-bold uppercase mb-1'>Target Country</label>
						<select
							value={form.countries}
							onChange={(e) => setForm({ ...form, countries: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						>
							<option value='ALL'>All Countries</option>
							<option value='IN'>India (IN)</option>
							<option value='US'>United States (US)</option>
							<option value='GB'>United Kingdom (GB)</option>
							<option value='DE'>Europe (DE)</option>
						</select>
					</div>
					<div>
						<label className='block font-bold uppercase mb-1'>A/B Variant</label>
						<select
							value={form.abVariant}
							onChange={(e) => setForm({ ...form, abVariant: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						>
							<option value='ALL'>Both A & B</option>
							<option value='A'>Variant A Only</option>
							<option value='B'>Variant B Only</option>
						</select>
					</div>
					<div>
						<label className='block font-bold uppercase mb-1'>CTA Link</label>
						<input
							type='text'
							value={form.ctaLink}
							onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						/>
					</div>
					<div>
						<label className='block font-bold uppercase mb-1'>Countdown (Hours)</label>
						<input
							type='number'
							min='1'
							max='720'
							value={form.hoursDuration}
							onChange={(e) => setForm({ ...form, hoursDuration: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						/>
					</div>
				</div>

				<div>
					<label className='block text-xs font-bold uppercase mb-1'>Image URL</label>
					<input
						type='text'
						value={form.imageUrl}
						onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
						className='w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded'
					/>
				</div>

				<button
					type='submit'
					className='w-full py-2.5 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-1.5'
				>
					<Plus className='w-4 h-4' /> Publish Banner
				</button>
			</form>

			{/* Active Banners List */}
			<div className='lg:col-span-7 space-y-3'>
				<h2 className='font-display text-2xl font-extrabold uppercase text-[#0D1012]'>
					Managed Homepage Banners ({banners.length})
				</h2>
				{banners.map((b) => (
					<div
						key={b.id}
						className={`bg-white border rounded-lg p-4 flex flex-col sm:flex-row gap-4 items-start justify-between ${
							b.active ? "border-[#E5E7EB]" : "border-[#E5E7EB] opacity-60"
						}`}
					>
						<img src={b.imageUrl} alt={b.title} className='w-full sm:w-28 h-20 object-cover rounded bg-[#0D1012]' />
						<div className='flex-1 min-w-0 space-y-1'>
							<div className='flex flex-wrap items-center gap-2'>
								<span className='px-2 py-0.5 bg-[#0D1012] text-white text-[10px] font-bold uppercase'>
									{b.badge}
								</span>
								<span className='inline-flex items-center gap-1 text-[11px] text-[#767A7F]'>
									<Globe className='w-3 h-3' /> {b.countries?.join(", ")}
								</span>
								<span className='inline-flex items-center gap-1 text-[11px] text-[#007DB5] font-semibold'>
									<FlaskConical className='w-3 h-3' /> {b.abVariant}
								</span>
							</div>
							<h3 className='font-display text-lg font-bold uppercase text-[#0D1012]'>{b.title}</h3>
							<p className='text-xs text-[#767A7F] line-clamp-2'>{b.subtitle}</p>
							{b.countdownEnd && (
								<p className='text-[11px] text-[#767A7F] inline-flex items-center gap-1'>
									<Clock className='w-3 h-3' /> Ends {new Date(b.countdownEnd).toLocaleString()}
								</p>
							)}
						</div>

						<div className='flex sm:flex-col gap-2'>
							<button
								type='button'
								onClick={() => toggleBannerActive(b.id)}
								className={`px-3 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1 ${
									b.active ? "bg-[#007DB5] text-white" : "bg-[#F7F8FA] text-[#767A7F] border border-[#E5E7EB]"
								}`}
							>
								{b.active ? <Eye className='w-3.5 h-3.5' /> : <EyeOff className='w-3.5 h-3.5' />}
								{b.active ? "Active" : "Paused"}
							</button>
							<button
								type='button'
								onClick={() => deleteBanner(b.id)}
								className='px-3 py-1.5 rounded text-xs font-bold text-[#BF2E35] border border-[#BF2E35]/30 hover:bg-[#BF2E35]/10 inline-flex items-center gap-1'
							>
								<Trash2 className='w-3.5 h-3.5' /> Delete
							</button>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default BannerManagerTab;
