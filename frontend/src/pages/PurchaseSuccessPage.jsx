import { ArrowRight, CheckCircle, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../stores/useCartStore";
import axios from "../lib/axios";
import Confetti from "react-confetti";

const PurchaseSuccessPage = () => {
	const [isProcessing, setIsProcessing] = useState(true);
	const { clearCart } = useCartStore();
	const [orderNumber, setOrderNumber] = useState("ORD-90241");

	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const sessionId = params.get("session_id");
		const orderParam = params.get("order");
		if (orderParam) setOrderNumber(orderParam);

		const finish = async () => {
			if (sessionId && !sessionId.startsWith("local_")) {
				try {
					await axios.post("/payments/checkout-success", { sessionId }, { timeout: 1500 });
				} catch {
					// ignore
				}
			}
			await clearCart();
			setIsProcessing(false);
		};
		finish();
	}, [clearCart]);

	if (isProcessing) {
		return <div className='min-h-[60vh] flex items-center justify-center text-sm font-bold'>Confirming order...</div>;
	}

	return (
		<div className='min-h-[80vh] flex items-center justify-center px-4 bg-[#F7F8FA]'>
			<Confetti
				width={window.innerWidth}
				height={window.innerHeight}
				gravity={0.12}
				style={{ zIndex: 99 }}
				numberOfPieces={300}
				recycle={false}
			/>

			<div className='max-w-md w-full bg-white border border-[#E5E7EB] rounded-lg shadow-xl p-8 relative z-10 text-center space-y-5'>
				<CheckCircle className='text-[#007DB5] w-14 h-14 mx-auto' />
				<div>
					<h1 className='font-display text-3xl font-extrabold uppercase text-[#0D1012]'>Purchase Confirmed</h1>
					<p className='text-sm text-[#767A7F] mt-1'>
						Thank you for your order. Loyalty points and order tracking have been added to your account.
					</p>
				</div>

				<div className='bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg p-4 text-xs space-y-2'>
					<div className='flex justify-between'>
						<span className='text-[#767A7F]'>Order Number</span>
						<span className='font-mono font-bold text-[#0D1012]'>{orderNumber}</span>
					</div>
					<div className='flex justify-between'>
						<span className='text-[#767A7F]'>Estimated Delivery</span>
						<span className='font-bold text-[#007DB5]'>2–4 Business Days</span>
					</div>
				</div>

				<div className='space-y-2.5'>
					<Link
						to='/account'
						className='w-full py-3 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center gap-2 transition-colors'
					>
						<Package className='w-4 h-4' /> View Order History
					</Link>
					<Link
						to='/shop'
						className='w-full py-3 border border-[#E5E7EB] hover:border-[#0D1012] text-[#0D1012] text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center gap-2 transition-colors'
					>
						Continue Shopping <ArrowRight className='w-4 h-4' />
					</Link>
				</div>
			</div>
		</div>
	);
};

export default PurchaseSuccessPage;
