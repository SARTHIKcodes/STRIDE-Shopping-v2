import { Link } from "react-router-dom";
import LazyImage from "./LazyImage";

const CategoryItem = ({ category }) => {
	return (
		<Link
			to={`/category/${category.slug}`}
			className='group relative block h-72 sm:h-80 w-full overflow-hidden rounded-lg bg-[#0D1012] border border-[#E5E7EB]'
		>
			<LazyImage
				src={category.imageUrl}
				fallbackSrc={category.fallbackUrl}
				alt={category.name}
				className='w-full h-full object-cover opacity-85 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:opacity-75'
			/>
			<div className='absolute inset-0 bg-gradient-to-t from-[#0D1012] via-[#0D1012]/30 to-transparent' />
			<div className='absolute bottom-0 left-0 right-0 p-5 z-10'>
				<span className='text-[11px] font-bold uppercase tracking-[0.16em] text-white/75'>Category</span>
				<h3 className='font-display text-white text-3xl font-extrabold uppercase tracking-tight mt-0.5'>
					{category.name}
				</h3>
				<p className='text-white/80 text-xs mt-1'>{category.subtitle}</p>
			</div>
		</Link>
	);
};

export default CategoryItem;
