import { useState } from "react";
import { PlusCircle, Upload, Loader } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import { CATEGORY_DEFINITIONS } from "../data/catalog";

const CreateProductForm = () => {
	const [newProduct, setNewProduct] = useState({
		name: "",
		brand: "Nike",
		gender: "Unisex",
		description: "",
		price: "",
		originalPrice: "",
		discountPercent: "0",
		category: "sneakers",
		colorName: "Black",
		stock: "15",
		isFeatured: true,
		image: "/shoes.jpg",
	});

	const { createProduct, loading } = useProductStore();

	const handleSubmit = async (e) => {
		e.preventDefault();
		await createProduct(newProduct);
		setNewProduct({
			name: "",
			brand: "Nike",
			gender: "Unisex",
			description: "",
			price: "",
			originalPrice: "",
			discountPercent: "0",
			category: "sneakers",
			colorName: "Black",
			stock: "15",
			isFeatured: true,
			image: "/shoes.jpg",
		});
	};

	const handleImageChange = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onloadend = () => setNewProduct({ ...newProduct, image: reader.result });
		reader.readAsDataURL(file);
	};

	return (
		<div className='bg-white border border-[#E5E7EB] rounded-lg p-6 sm:p-8 max-w-2xl mx-auto'>
			<h2 className='font-display text-2xl font-extrabold uppercase text-[#0D1012] mb-5'>Create New Product</h2>

			<form onSubmit={handleSubmit} className='space-y-4 text-xs'>
				<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
					<div className='sm:col-span-2'>
						<label htmlFor='prod-name' className='block font-bold uppercase mb-1'>Product Name</label>
						<input
							id='prod-name'
							type='text'
							required
							value={newProduct.name}
							onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						/>
					</div>

					<div>
						<label htmlFor='prod-brand' className='block font-bold uppercase mb-1'>Brand</label>
						<select
							id='prod-brand'
							value={newProduct.brand}
							onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						>
							<option value='Nike'>Nike</option>
							<option value='Adidas'>Adidas</option>
							<option value='Puma'>Puma</option>
						</select>
					</div>

					<div>
						<label htmlFor='prod-gender' className='block font-bold uppercase mb-1'>Gender</label>
						<select
							id='prod-gender'
							value={newProduct.gender}
							onChange={(e) => setNewProduct({ ...newProduct, gender: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						>
							<option value='Men'>Men</option>
							<option value='Women'>Women</option>
							<option value='Unisex'>Unisex</option>
						</select>
					</div>

					<div>
						<label htmlFor='prod-cat' className='block font-bold uppercase mb-1'>Category</label>
						<select
							id='prod-cat'
							value={newProduct.category}
							onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						>
							{CATEGORY_DEFINITIONS.map((c) => (
								<option key={c.slug} value={c.slug}>{c.name}</option>
							))}
						</select>
					</div>

					<div>
						<label htmlFor='prod-color' className='block font-bold uppercase mb-1'>Primary Color</label>
						<select
							id='prod-color'
							value={newProduct.colorName}
							onChange={(e) => setNewProduct({ ...newProduct, colorName: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						>
							<option value='Black'>Black</option>
							<option value='White'>White</option>
							<option value='Blue'>Blue</option>
							<option value='Red'>Red</option>
							<option value='Yellow'>Yellow</option>
							<option value='Green'>Green</option>
						</select>
					</div>

					<div>
						<label htmlFor='prod-price' className='block font-bold uppercase mb-1'>Sale Price (INR ₹)</label>
						<input
							id='prod-price'
							type='number'
							required
							value={newProduct.price}
							onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						/>
					</div>

					<div>
						<label htmlFor='prod-orig' className='block font-bold uppercase mb-1'>Original Price (INR ₹)</label>
						<input
							id='prod-orig'
							type='number'
							value={newProduct.originalPrice}
							onChange={(e) => setNewProduct({ ...newProduct, originalPrice: e.target.value })}
							className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
						/>
					</div>
				</div>

				<div>
					<label htmlFor='prod-desc' className='block font-bold uppercase mb-1'>Description</label>
					<textarea
						id='prod-desc'
						rows={3}
						required
						value={newProduct.description}
						onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
						className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
					/>
				</div>

				<div className='flex items-center justify-between'>
					<label className='cursor-pointer inline-flex items-center gap-2 px-3 py-2 bg-[#F7F8FA] border border-[#E5E7EB] rounded font-bold'>
						<Upload className='w-4 h-4' /> Upload Image
						<input type='file' accept='image/*' onChange={handleImageChange} className='sr-only' />
					</label>

					<label className='flex items-center gap-2 font-bold'>
						<input
							type='checkbox'
							checked={newProduct.isFeatured}
							onChange={(e) => setNewProduct({ ...newProduct, isFeatured: e.target.checked })}
							className='accent-[#0D1012]'
						/>
						Feature on Homepage
					</label>
				</div>

				<button
					type='submit'
					disabled={loading}
					className='w-full py-3 bg-[#0D1012] hover:bg-[#007DB5] text-white font-bold uppercase tracking-widest rounded flex items-center justify-center gap-2'
				>
					{loading ? <Loader className='w-4 h-4 animate-spin' /> : <PlusCircle className='w-4 h-4' />}
					Publish Product
				</button>
			</form>
		</div>
	);
};

export default CreateProductForm;
