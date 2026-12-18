import { BarChart, PlusCircle, ShoppingBasket, Megaphone } from "lucide-react";
import { useEffect, useState } from "react";
import AnalyticsTab from "../components/AnalyticsTab";
import CreateProductForm from "../components/CreateProductForm";
import ProductsList from "../components/ProductsList";
import BannerManagerTab from "../components/BannerManagerTab";
import { useProductStore } from "../stores/useProductStore";

const tabs = [
	{ id: "banners", label: "Dynamic Banners", icon: Megaphone },
	{ id: "create", label: "Create Product", icon: PlusCircle },
	{ id: "products", label: "Catalog Inventory", icon: ShoppingBasket },
	{ id: "analytics", label: "Analytics & A/B Tests", icon: BarChart },
];

const AdminPage = () => {
	const [activeTab, setActiveTab] = useState("banners");
	const { fetchAllProducts } = useProductStore();

	useEffect(() => {
		fetchAllProducts();
	}, [fetchAllProducts]);

	return (
		<div className='bg-[#F7F8FA] min-h-screen py-10'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				<div className='text-center mb-8'>
					<p className='text-xs font-bold uppercase tracking-[0.16em] text-[#007DB5]'>Storefront Operations</p>
					<h1 className='font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#0D1012] mt-1'>
						Admin Studio
					</h1>
				</div>

				<div className='flex flex-wrap justify-center gap-2 mb-8'>
					{tabs.map((tab) => (
						<button
							key={tab.id}
							type='button'
							onClick={() => setActiveTab(tab.id)}
							className={`flex items-center px-4 py-2.5 rounded text-xs font-bold uppercase tracking-wider transition-colors ${
								activeTab === tab.id
									? "bg-[#0D1012] text-white"
									: "bg-white border border-[#E5E7EB] text-[#0D1012] hover:border-[#0D1012]"
							}`}
						>
							<tab.icon className='mr-2 h-4 w-4' />
							{tab.label}
						</button>
					))}
				</div>

				{activeTab === "banners" && <BannerManagerTab />}
				{activeTab === "create" && <CreateProductForm />}
				{activeTab === "products" && <ProductsList />}
				{activeTab === "analytics" && <AnalyticsTab />}
			</div>
		</div>
	);
};

export default AdminPage;
