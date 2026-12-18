import { useEffect } from "react";
import { X, Ruler } from "lucide-react";

const SizeGuideModal = ({ isFootwear, onClose }) => {
	useEffect(() => {
		const onKey = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [onClose]);

	return (
		<div
			className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60'
			role='dialog'
			aria-modal='true'
			aria-label='Size Guide'
			onClick={onClose}
		>
			<div
				className='bg-white rounded-lg max-w-xl w-full p-6 shadow-2xl border border-[#E5E7EB]'
				onClick={(e) => e.stopPropagation()}
			>
				<div className='flex items-center justify-between pb-3 mb-4 border-b border-[#E5E7EB]'>
					<div className='flex items-center gap-2'>
						<Ruler className='w-5 h-5 text-[#007DB5]' />
						<h2 className='font-display text-2xl font-extrabold uppercase text-[#0D1012]'>
							{isFootwear ? "Footwear Size Guide (UK / US / EU)" : "Apparel Size Guide (XS – XXL)"}
						</h2>
					</div>
					<button
						type='button'
						onClick={onClose}
						aria-label='Close size guide'
						className='p-1.5 rounded-full hover:bg-[#F7F8FA]'
					>
						<X className='w-5 h-5' />
					</button>
				</div>

				{isFootwear ? (
					<div className='overflow-x-auto'>
						<table className='w-full text-xs text-left border-collapse'>
							<thead>
								<tr className='bg-[#F7F8FA] border-b border-[#E5E7EB] uppercase text-[#767A7F]'>
									<th className='p-2.5'>UK</th>
									<th className='p-2.5'>US Men</th>
									<th className='p-2.5'>US Women</th>
									<th className='p-2.5'>EU</th>
									<th className='p-2.5'>Foot Length (cm)</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-[#E5E7EB]'>
								{[
									["UK 6", "7", "8.5", "40", "25.0"],
									["UK 7", "8", "9.5", "41", "25.8"],
									["UK 8", "9", "10.5", "42.5", "26.7"],
									["UK 9", "10", "11.5", "44", "27.5"],
									["UK 10", "11", "12.5", "45", "28.4"],
									["UK 11", "12", "13.5", "46", "29.2"],
									["UK 12", "13", "14.5", "47.5", "30.0"],
								].map((row) => (
									<tr key={row[0]}>
										{row.map((cell, i) => (
											<td key={i} className={`p-2.5 ${i === 0 ? "font-bold text-[#0D1012]" : "text-[#767A7F]"}`}>
												{cell}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : (
					<div className='overflow-x-auto'>
						<table className='w-full text-xs text-left border-collapse'>
							<thead>
								<tr className='bg-[#F7F8FA] border-b border-[#E5E7EB] uppercase text-[#767A7F]'>
									<th className='p-2.5'>Size</th>
									<th className='p-2.5'>Chest (in)</th>
									<th className='p-2.5'>Waist (in)</th>
									<th className='p-2.5'>Length (cm)</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-[#E5E7EB]'>
								{[
									["XS", "34–36", "28–30", "67"],
									["S", "36–38", "30–32", "69"],
									["M", "38–40", "32–34", "71"],
									["L", "40–42", "34–36", "73"],
									["XL", "42–44", "36–38", "75"],
									["XXL", "44–47", "38–41", "77"],
								].map((row) => (
									<tr key={row[0]}>
										{row.map((cell, i) => (
											<td key={i} className={`p-2.5 ${i === 0 ? "font-bold text-[#0D1012]" : "text-[#767A7F]"}`}>
												{cell}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}

				<p className='text-xs text-[#767A7F] mt-4'>
					Fit Tip: Between sizes? Size up for wider feet or relaxed outer layering. Free 30-day size exchanges included.
				</p>
			</div>
		</div>
	);
};

export default SizeGuideModal;
