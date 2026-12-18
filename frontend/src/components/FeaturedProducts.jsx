import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "./ProductCard";

const FeaturedProducts = ({ featuredProducts, title = "Featured Releases", subtitle, onQuickView }) => {
	const [currentIndex, setCurrentIndex] = useState(0);
	const [itemsPerPage, setItemsPerPage] = useState(4);

	useEffect(() => {
		const handleResize = () => {
			if (window.innerWidth < 640) setItemsPerPage(1);
			else if (window.innerWidth < 1024) setItemsPerPage(2);
			else if (window.innerWidth < 1280) setItemsPerPage(3);
			else setItemsPerPage(4);
		};

		handleResize();
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	useEffect(() => {
		setCurrentIndex(0);
	}, [featuredProducts.length, itemsPerPage]);

	const nextSlide = () => {
		setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, featuredProducts.length - itemsPerPage)));
	};

	const prevSlide = () => {
		setCurrentIndex((prev) => Math.max(0, prev - 1));
	};

	const isStartDisabled = currentIndex === 0;
	const isEndDisabled = currentIndex >= featuredProducts.length - itemsPerPage;

	return (
		<section className='py-12' aria-label={title}>
			<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6'>
				<div>
					<p className='text-xs font-bold uppercase tracking-[0.16em] text-[#007DB5]'>Curated Rotation</p>
					<h2 className='font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#0D1012] mt-1'>
						{title}
					</h2>
					{subtitle && <p className='text-sm text-[#767A7F] mt-1'>{subtitle}</p>}
				</div>
				<div className='flex items-center gap-2'>
					<button
						type='button'
						onClick={prevSlide}
						disabled={isStartDisabled}
						aria-label='Previous featured products'
						className='p-2.5 rounded-full border border-[#E5E7EB] bg-white text-[#0D1012] hover:border-[#0D1012] disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
					>
						<ChevronLeft className='w-5 h-5' />
					</button>
					<button
						type='button'
						onClick={nextSlide}
						disabled={isEndDisabled}
						aria-label='Next featured products'
						className='p-2.5 rounded-full border border-[#E5E7EB] bg-white text-[#0D1012] hover:border-[#0D1012] disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
					>
						<ChevronRight className='w-5 h-5' />
					</button>
				</div>
			</div>

			<div className='overflow-hidden'>
				<div
					className='flex transition-transform duration-300 ease-out'
					style={{ transform: `translateX(-${currentIndex * (100 / itemsPerPage)}%)` }}
				>
					{featuredProducts.map((product) => (
						<div key={product._id} className='w-full sm:w-1/2 lg:w-1/3 xl:w-1/4 flex-shrink-0 px-2'>
							<ProductCard product={product} onQuickView={onQuickView} />
						</div>
					))}
				</div>
			</div>
		</section>
	);
};

export default FeaturedProducts;
