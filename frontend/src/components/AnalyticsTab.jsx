import { Users, Package, ShoppingCart, DollarSign, FlaskConical } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useProductStore } from "../stores/useProductStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";

const DAILY_DATA = [
	{ name: "Mon", sales: 42, revenue: 184000 },
	{ name: "Tue", sales: 58, revenue: 242000 },
	{ name: "Wed", sales: 51, revenue: 215000 },
	{ name: "Thu", sales: 74, revenue: 312000 },
	{ name: "Fri", sales: 89, revenue: 389000 },
	{ name: "Sat", sales: 112, revenue: 495000 },
	{ name: "Sun", sales: 96, revenue: 418000 },
];

const AnalyticsTab = () => {
	const { products } = useProductStore();
	const { abMetrics } = useStorefrontStore();

	const convRateA = ((abMetrics.A.conversions / Math.max(1, abMetrics.A.impressions)) * 100).toFixed(2);
	const convRateB = ((abMetrics.B.conversions / Math.max(1, abMetrics.B.impressions)) * 100).toFixed(2);

	return (
		<div className='max-w-6xl mx-auto space-y-6'>
			<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
				{[
					{ title: "Active Users", value: "2,815", icon: Users },
					{ title: "Catalog Products", value: String(products.length), icon: Package },
					{ title: "Weekly Orders", value: "522", icon: ShoppingCart },
					{ title: "Weekly Revenue", value: "₹22,55,000", icon: DollarSign },
				].map((card) => (
					<div key={card.title} className='bg-white border border-[#E5E7EB] rounded-lg p-5 flex items-center justify-between'>
						<div>
							<p className='text-xs font-bold uppercase tracking-wider text-[#767A7F]'>{card.title}</p>
							<p className='font-display text-3xl font-extrabold text-[#0D1012] mt-1'>{card.value}</p>
						</div>
						<card.icon className='w-8 h-8 text-[#007DB5]' />
					</div>
				))}
			</div>

			{/* A/B Testing Live Conversion Comparison */}
			<div className='bg-white border border-[#E5E7EB] rounded-lg p-5 space-y-3'>
				<div className='flex items-center gap-2'>
					<FlaskConical className='w-5 h-5 text-[#007DB5]' />
					<h3 className='font-display text-xl font-extrabold uppercase text-[#0D1012]'>
						A/B Layout & Promotion Experiment Telemetry
					</h3>
				</div>
				<div className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs'>
					<div className='p-4 bg-[#F7F8FA] rounded border border-[#E5E7EB]'>
						<p className='font-bold uppercase text-[#0D1012]'>Variant A — Full-Bleed Editorial Hero</p>
						<p className='text-[#767A7F] mt-1'>
							Impressions: <strong>{abMetrics.A.impressions}</strong> · Clicks: <strong>{abMetrics.A.clicks}</strong> · Conversions: <strong>{abMetrics.A.conversions}</strong>
						</p>
						<p className='text-sm font-extrabold text-[#0D1012] mt-2'>Conversion Rate: {convRateA}%</p>
					</div>
					<div className='p-4 bg-[#F7F8FA] rounded border border-[#007DB5]'>
						<p className='font-bold uppercase text-[#007DB5]'>Variant B — Split Contrast + Flash CTA</p>
						<p className='text-[#767A7F] mt-1'>
							Impressions: <strong>{abMetrics.B.impressions}</strong> · Clicks: <strong>{abMetrics.B.clicks}</strong> · Conversions: <strong>{abMetrics.B.conversions}</strong>
						</p>
						<p className='text-sm font-extrabold text-[#007DB5] mt-2'>Conversion Rate: {convRateB}%</p>
					</div>
				</div>
			</div>

			<div className='bg-white border border-[#E5E7EB] rounded-lg p-5'>
				<h3 className='font-display text-xl font-extrabold uppercase text-[#0D1012] mb-4'>
					7-Day Sales & Revenue Velocity
				</h3>
				<ResponsiveContainer width='100%' height={320}>
					<LineChart data={DAILY_DATA}>
						<CartesianGrid strokeDasharray='3 3' stroke='#E5E7EB' />
						<XAxis dataKey='name' stroke='#767A7F' />
						<YAxis yAxisId='left' stroke='#0D1012' />
						<YAxis yAxisId='right' orientation='right' stroke='#007DB5' />
						<Tooltip />
						<Legend />
						<Line yAxisId='left' type='monotone' dataKey='sales' stroke='#0D1012' strokeWidth={2} name='Orders' />
						<Line yAxisId='right' type='monotone' dataKey='revenue' stroke='#007DB5' strokeWidth={2} name='Revenue (₹)' />
					</LineChart>
				</ResponsiveContainer>
			</div>
		</div>
	);
};

export default AnalyticsTab;
