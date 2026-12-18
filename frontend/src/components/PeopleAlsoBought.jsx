import { useMemo } from "react";
import { useProductStore } from "../stores/useProductStore";
import ProductCard from "./ProductCard";

const PeopleAlsoBought = () => {
	const { products } = useProductStore();

	const recommendations = useMemo(() => {
		return [...products].sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 3);
	}, [products]);

	if (recommendations.length === 0) return null;

	return (
		<section className='mt-12 pt-8 border-t border-[#E5E7EB]'>
			<h3 className='font-display text-2xl font-extrabold uppercase text-[#0D1012] mb-5'>People Also Bought</h3>
			<div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
				{recommendations.map((product) => (
					<ProductCard key={product._id} product={product} />
				))}
			</div>
		</section>
	);
};

export default PeopleAlsoBought;
