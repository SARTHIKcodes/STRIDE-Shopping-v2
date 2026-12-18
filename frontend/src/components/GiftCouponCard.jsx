import { useEffect, useState } from "react";
import { useCartStore } from "../stores/useCartStore";
import { Tag } from "lucide-react";

const GiftCouponCard = () => {
	const [userInputCode, setUserInputCode] = useState("");
	const { coupon, isCouponApplied, applyCoupon, getMyCoupon, removeCoupon } = useCartStore();

	useEffect(() => {
		getMyCoupon();
	}, [getMyCoupon]);

	const handleApplyCoupon = (e) => {
		e.preventDefault();
		if (!userInputCode.trim()) return;
		applyCoupon(userInputCode);
	};

	const handleRemoveCoupon = () => {
		removeCoupon();
		setUserInputCode("");
	};

	return (
		<div className='rounded-lg border border-[#E5E7EB] bg-white p-5 space-y-4'>
			<div className='flex items-center gap-2'>
				<Tag className='w-4 h-4 text-[#007DB5]' />
				<h3 className='font-display text-lg font-extrabold uppercase text-[#0D1012]'>Promo & Coupon Code</h3>
			</div>

			<form onSubmit={handleApplyCoupon} className='flex gap-2'>
				<input
					type='text'
					id='voucher'
					className='flex-1 rounded border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0D1012] placeholder-[#767A7F] focus:bg-white focus:border-[#0D1012] focus:outline-none uppercase'
					placeholder='Enter code (e.g. STRIDE15)'
					value={userInputCode}
					onChange={(e) => setUserInputCode(e.target.value)}
				/>
				<button
					type='submit'
					className='px-4 py-2 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-bold uppercase tracking-wider rounded transition-colors'
				>
					Apply
				</button>
			</form>

			<div className='flex flex-wrap gap-1.5 text-[11px]'>
				{["STRIDE15", "SAVE20", "WELCOME10"].map((code) => (
					<button
						key={code}
						type='button'
						onClick={() => {
							setUserInputCode(code);
							applyCoupon(code);
						}}
						className='px-2 py-1 bg-[#F7F8FA] border border-[#E5E7EB] hover:border-[#0D1012] rounded font-mono font-bold text-[#0D1012]'
					>
						{code}
					</button>
				))}
			</div>

			{isCouponApplied && coupon && (
				<div className='p-3 bg-[#F7F8FA] border border-[#007DB5]/30 rounded flex items-center justify-between text-xs'>
					<div>
						<span className='font-bold text-[#0D1012]'>{coupon.code}</span>
						<span className='text-[#007DB5] ml-2 font-semibold'>-{coupon.discountPercentage}% Applied</span>
					</div>
					<button type='button' onClick={handleRemoveCoupon} className='text-[#BF2E35] font-bold hover:underline'>
						Remove
					</button>
				</div>
			)}
		</div>
	);
};

export default GiftCouponCard;
