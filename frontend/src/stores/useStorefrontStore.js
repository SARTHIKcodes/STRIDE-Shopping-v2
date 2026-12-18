import { create } from "zustand";

const STORAGE_KEY = "stride_storefront_v1";

const DEFAULT_BANNERS = [
	{
		id: "bnr-1",
		title: "NITRO VELOCITY DROP",
		subtitle: "Carbon-infused propulsion meets high-contrast street architecture. Limited archive release.",
		ctaLabel: "Shop Sneakers",
		ctaLink: "/category/sneakers",
		badge: "LIMITED CAMPAIGN",
		imageUrl: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1600&q=80",
		fallbackUrl: "/shoes.jpg",
		countries: ["ALL"],
		abVariant: "ALL",
		countdownEnd: new Date(Date.now() + 1000 * 60 * 60 * 42).toISOString(),
		active: true,
		theme: "dark",
	},
	{
		id: "bnr-2",
		title: "MONSOON STORM-SHELL EDIT",
		subtitle: "20,000mm seam-sealed outerwear & trail traction engineered for India's wettest routes.",
		ctaLabel: "Explore Jackets",
		ctaLink: "/category/jackets",
		badge: "INDIA EXCLUSIVE · UP TO 25% OFF",
		imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1600&q=80",
		fallbackUrl: "/jackets.jpg",
		countries: ["IN"],
		abVariant: "ALL",
		countdownEnd: new Date(Date.now() + 1000 * 60 * 60 * 18).toISOString(),
		active: true,
		theme: "dark",
	},
	{
		id: "bnr-3",
		title: "TRANSATLANTIC STUDIO ARCHIVE",
		subtitle: "Complimentary 2-day express dispatch across North America & UK on flagship runners.",
		ctaLabel: "Shop Running",
		ctaLink: "/category/running-shoes",
		badge: "US & UK MEMBER ACCESS",
		imageUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=80",
		fallbackUrl: "/shoes.jpg",
		countries: ["US", "GB", "DE"],
		abVariant: "ALL",
		countdownEnd: new Date(Date.now() + 1000 * 60 * 60 * 72).toISOString(),
		active: true,
		theme: "dark",
	},
];

function loadInitial() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw) return JSON.parse(raw);
	} catch {
		// ignore storage errors
	}
	return null;
}

function saveState(state) {
	try {
		localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({
				country: state.country,
				abVariant: state.abVariant,
				abMetrics: state.abMetrics,
				banners: state.banners,
				recentlyViewedIds: state.recentlyViewedIds,
				viewedCategories: state.viewedCategories,
				viewedBrands: state.viewedBrands,
				notifications: state.notifications,
			})
		);
	} catch {
		// ignore
	}
}

const saved = loadInitial();
const defaultVariant = saved?.abVariant || (Math.random() < 0.5 ? "A" : "B");

export const useStorefrontStore = create((set, get) => ({
	country: saved?.country || "IN",
	abVariant: defaultVariant,
	abMetrics: saved?.abMetrics || {
		A: { impressions: 1420, clicks: 214, conversions: 68 },
		B: { impressions: 1395, clicks: 249, conversions: 84 },
	},
	banners: saved?.banners || DEFAULT_BANNERS,
	recentlyViewedIds: saved?.recentlyViewedIds || ["prod-nk-001", "prod-ad-002"],
	viewedCategories: saved?.viewedCategories || ["sneakers", "running-shoes"],
	viewedBrands: saved?.viewedBrands || ["Nike", "Adidas"],
	notifications: saved?.notifications || [
		{
			id: "notif-1",
			type: "price-drop",
			title: "Price Drop Alert: Air Velocity Nitro 4",
			message: "Reduced by 25% — now available at limited campaign pricing.",
			productId: "prod-nk-001",
			read: false,
			createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
		},
		{
			id: "notif-2",
			type: "back-in-stock",
			title: "Back in Stock: Adizero Carbon Tempo Pro",
			message: "Green UK 8 has been restocked in limited quantity.",
			productId: "prod-ad-002",
			read: false,
			createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
		},
	],

	setCountry: (country) => {
		set({ country });
		saveState(get());
	},

	setAbVariant: (abVariant) => {
		set({ abVariant });
		saveState(get());
	},

	trackAbEvent: (eventType) => {
		const { abVariant, abMetrics } = get();
		const curr = abMetrics[abVariant] || { impressions: 0, clicks: 0, conversions: 0 };
		const next = {
			...abMetrics,
			[abVariant]: {
				...curr,
				[eventType]: (curr[eventType] || 0) + 1,
			},
		};
		set({ abMetrics: next });
		saveState(get());
	},

	addBanner: (banner) => {
		const newBanner = {
			...banner,
			id: `bnr-${Date.now()}`,
			active: banner.active ?? true,
			countries: banner.countries?.length ? banner.countries : ["ALL"],
			abVariant: banner.abVariant || "ALL",
			theme: banner.theme || "dark",
		};
		set((s) => ({ banners: [newBanner, ...s.banners] }));
		saveState(get());
	},

	updateBanner: (id, patch) => {
		set((s) => ({
			banners: s.banners.map((b) => (b.id === id ? { ...b, ...patch } : b)),
		}));
		saveState(get());
	},

	toggleBannerActive: (id) => {
		set((s) => ({
			banners: s.banners.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
		}));
		saveState(get());
	},

	deleteBanner: (id) => {
		set((s) => ({
			banners: s.banners.filter((b) => b.id !== id),
		}));
		saveState(get());
	},

	trackProductView: (product) => {
		if (!product?._id) return;
		set((s) => {
			const recentlyViewedIds = [product._id, ...s.recentlyViewedIds.filter((id) => id !== product._id)].slice(0, 12);
			const viewedCategories = [product.category, ...s.viewedCategories.filter((c) => c !== product.category)].slice(0, 6);
			const viewedBrands = [product.brand, ...s.viewedBrands.filter((b) => b !== product.brand)].slice(0, 6);
			return { recentlyViewedIds, viewedCategories, viewedBrands };
		});
		saveState(get());
	},

	pushNotification: (notif) => {
		const entry = {
			id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
			read: false,
			createdAt: new Date().toISOString(),
			...notif,
		};
		set((s) => ({ notifications: [entry, ...s.notifications].slice(0, 20) }));
		saveState(get());
	},

	markAllNotificationsRead: () => {
		set((s) => ({
			notifications: s.notifications.map((n) => ({ ...n, read: true })),
		}));
		saveState(get());
	},
}));
