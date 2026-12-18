import { XCircle, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const PurchaseCancelPage = () => {
	return (
		<div className='min-h-[75vh] flex items-center justify-center px-4 bg-[#F7F8FA]'>
			<div className='max-w-md w-full bg-white border border-[#E5E7EB] rounded-lg shadow-lg p-8 text-center space-y-4'>
				<XCircle className='text-[#BF2E35] w-14 h-14 mx-auto' />
				<h1 className='font-display text-3xl font-extrabold uppercase text-[#0D1012]'>Checkout Cancelled</h1>
				<p className='text-sm text-[#767A7F]'>
					Your order has been cancelled and no charges were made. Your bag items remain saved.
				</p>
				<Link
					to='/cart'
					className='inline-flex items-center justify-center gap-2 w-full py-3 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-bold uppercase tracking-widest rounded transition-colors'
				>
					<ArrowLeft className='w-4 h-4' /> Return to Bag
				</Link>
			</div>
		</div>
	);
};

export default PurchaseCancelPage;
