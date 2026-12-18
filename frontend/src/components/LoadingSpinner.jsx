const LoadingSpinner = () => {
	return (
		<div className='flex items-center justify-center min-h-[60vh] bg-white' role='status' aria-live='polite'>
			<div className='relative'>
				<div className='w-12 h-12 border-[#E5E7EB] border-2 rounded-full' />
				<div className='w-12 h-12 border-[#0D1012] border-t-2 animate-spin rounded-full absolute left-0 top-0' />
				<span className='sr-only'>Loading content</span>
			</div>
		</div>
	);
};

export default LoadingSpinner;
