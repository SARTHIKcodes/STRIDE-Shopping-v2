import { Trash, Star } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { formatPrice } from "../lib/currency";

const ProductsList = () => {
	const { deleteProduct, toggleFeaturedProduct, products } = useProductStore();
	const { country } = useStorefrontStore();

	return (
		<div className='bg-white border border-[#E5E7EB] rounded-lg overflow-hidden max-w-5xl mx-auto'>
			<div className='overflow-x-auto'>
				<table className='min-w-full divide-y divide-[#E5E7EB] text-xs'>
					<thead className='bg-[#F7F8FA] text-[#767A7F] uppercase'>
						<tr>
							<th className='px-5 py-3 text-left font-bold'>Product</th>
							<th className='px-5 py-3 text-left font-bold'>Brand</th>
							<th className='px-5 py-3 text-left font-bold'>Price</th>
							<th className='px-5 py-3 text-left font-bold'>Category</th>
							<th className='px-5 py-3 text-left font-bold'>Featured</th>
							<th className='px-5 py-3 text-left font-bold'>Delete</th>
						</tr>
					</thead>
					<tbody className='divide-y divide-[#E5E7EB]'>
						{products.map((product) => (
							<tr key={product._id} className='hover:bg-[#F7F8FA]'>
								<td className='px-5 py-3 whitespace-nowrap'>
									<div className='flex items-center gap-3'>
										<img
											className='h-10 w-10 rounded object-cover border border-[#E5E7EB]'
											src={product.colors?.[0]?.image || product.image}
											alt={product.name}
										/>
										<div>
											<p className='font-bold text-[#0D1012]'>{product.name}</p>
											<p className='text-[11px] text-[#767A7F] font-mono'>{product.sku}</p>
										</div>
									</div>
								</td>
								<td className='px-5 py-3 font-semibold'>{product.brand}</td>
								<td className='px-5 py-3 font-bold'>{formatPrice(product.price, country)}</td>
								<td className='px-5 py-3 capitalize text-[#767A7F]'>{product.category}</td>
								<td className='px-5 py-3'>
									<button
										type='button'
										onClick={() => toggleFeaturedProduct(product._id)}
										aria-label='Toggle featured'
										className={`p-1.5 rounded-full ${
											product.isFeatured ? "bg-[#0D1012] text-white" : "bg-[#F7F8FA] text-[#767A7F]"
										}`}
									>
										<Star className='w-4 h-4 fill-current' />
									</button>
								</td>
								<td className='px-5 py-3'>
									<button
										type='button'
										onClick={() => deleteProduct(product._id)}
										aria-label={`Delete ${product.name}`}
										className='text-[#BF2E35] hover:opacity-75'
									>
										<Trash className='w-4 h-4' />
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
};

export default ProductsList;
