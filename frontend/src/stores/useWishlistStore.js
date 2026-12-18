import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios";
import { useStorefrontStore } from "./useStorefrontStore";

const WISHLIST_KEY = "stride_wishlist_v1";

function loadWishlist() {
	try {
		const raw = localStorage.getItem(WISHLIST_KEY);
		if (raw) return JSON.parse(raw);
	} catch {
		// ignore
	}
	return null;
}

function saveWishlist(state) {
	try {
		localStorage.setItem(
			WISHLIST_KEY,
			JSON.stringify({
				items: state.items,
				collections: state.collections,
			})
		);
	} catch {
		// ignore
	}
}

const initial = loadWishlist();

export const useWishlistStore = create((set, get) => ({
	items: initial?.items || [
		{
			productId: "prod-nk-001",
			collection: "Race Day",
			addedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
			notifyPriceDrop: true,
			notifyBackInStock: false,
			savedPrice: 5499,
			preferredColor: "Red",
			preferredSize: "UK 9",
		},
	],
	collections: initial?.collections || ["Saved Items", "Race Day", "Winter Fits"],

	isInWishlist: (productId) => {
		return get().items.some((item) => item.productId === productId);
	},

	toggleWishlist: (product, opts = {}) => {
		const exists = get().items.some((i) => i.productId === product._id);
		if (exists) {
			set((s) => ({ items: s.items.filter((i) => i.productId !== product._id) }));
			saveWishlist(get());
			toast.success("Removed from wishlist");
			return false;
		}
		const newItem = {
			productId: product._id,
			collection: opts.collection || "Saved Items",
			addedAt: new Date().toISOString(),
			notifyPriceDrop: opts.notifyPriceDrop ?? true,
			notifyBackInStock: opts.notifyBackInStock ?? false,
			savedPrice: product.price,
			preferredColor: opts.color || product.colors?.[0]?.name || "Black",
			preferredSize: opts.size || product.sizes?.[0] || "M",
		};
		set((s) => ({ items: [newItem, ...s.items] }));
		saveWishlist(get());
		toast.success(`Saved to ${newItem.collection}`);
		return true;
	},

	removeFromWishlist: (productId) => {
		set((s) => ({ items: s.items.filter((i) => i.productId !== productId) }));
		saveWishlist(get());
		toast.success("Removed from wishlist");
	},

	createCollection: (name) => {
		const trimmed = name.trim();
		if (!trimmed) return;
		if (get().collections.includes(trimmed)) {
			toast.error("Collection already exists");
			return;
		}
		set((s) => ({ collections: [...s.collections, trimmed] }));
		saveWishlist(get());
		toast.success(`Created list "${trimmed}"`);
	},

	moveToCollection: (productId, collectionName) => {
		set((s) => ({
			items: s.items.map((i) => (i.productId === productId ? { ...i, collection: collectionName } : i)),
		}));
		saveWishlist(get());
		toast.success(`Moved to ${collectionName}`);
	},

	toggleAlert: (productId, alertKey, productName) => {
		let enabled = false;
		set((s) => ({
			items: s.items.map((i) => {
				if (i.productId !== productId) return i;
				enabled = !i[alertKey];
				return { ...i, [alertKey]: enabled };
			}),
		}));
		saveWishlist(get());
		const label = alertKey === "notifyPriceDrop" ? "Price-drop" : "Back-in-stock";
		toast.success(`${label} alerts ${enabled ? "enabled" : "disabled"}`);
		if (enabled) {
			useStorefrontStore.getState().pushNotification({
				type: alertKey === "notifyPriceDrop" ? "price-drop" : "back-in-stock",
				title: `${label} alert active`,
				message: `We'll notify you immediately for ${productName || "this item"}.`,
				productId,
			});
		}
	},

	triggerDemoPriceDrop: (product) => {
		useStorefrontStore.getState().pushNotification({
			type: "price-drop",
			title: `Price Drop: ${product.name}`,
			message: "A wishlisted item dropped in price — grab it before stock runs out.",
			productId: product._id,
		});
		toast.success("Price-drop notification sent!");
	},
}));

// Keep axios unused import warning away if needed later
void axios;
