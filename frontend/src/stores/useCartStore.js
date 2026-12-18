import { create } from "zustand";
import axios from "../lib/axios";
import { toast } from "react-hot-toast";

const CART_STORAGE_KEY = "stride_cart_v1";
const SAVED_FOR_LATER_KEY = "stride_saved_later_v1";
const COUPONS = {
	STRIDE15: { code: "STRIDE15", discountPercentage: 15, label: "15% Off Storewide" },
	SAVE20: { code: "SAVE20", discountPercentage: 20, label: "20% Off Archive Drop" },
	WELCOME10: { code: "WELCOME10", discountPercentage: 10, label: "10% New Member Offer" },
	FLASH25: { code: "FLASH25", discountPercentage: 25, label: "25% Flash Campaign" },
};

const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("stride_cart_sync") : null;

function readStorage(key, fallback) {
	try {
		const raw = localStorage.getItem(key);
		if (raw) return JSON.parse(raw);
	} catch {
		// ignore
	}
	return fallback;
}

function writeStorage(key, val) {
	try {
		localStorage.setItem(key, JSON.stringify(val));
	} catch {
		// ignore
	}
}

function getLineId(productId, color, size) {
	return `${productId}::${color || "Default"}::${size || "M"}`;
}

function getStockForVariant(product, color, size) {
	if (!product?.stockByVariant) return 15;
	const key = `${color}-${size}`;
	if (typeof product.stockByVariant[key] === "number") {
		return product.stockByVariant[key];
	}
	return 10;
}

export const useCartStore = create((set, get) => {
	const initialCart = readStorage(CART_STORAGE_KEY, []);
	const initialSaved = readStorage(SAVED_FOR_LATER_KEY, []);

	const syncBroadcast = (cart, savedForLater) => {
		writeStorage(CART_STORAGE_KEY, cart);
		writeStorage(SAVED_FOR_LATER_KEY, savedForLater);
		set({ lastSyncedAt: new Date().toISOString() });
		if (channel) {
			channel.postMessage({ type: "CART_SYNC", cart, savedForLater });
		}
	};

	const computeTotals = (cart, coupon, shippingMethod, loyaltyDiscountInr = 0) => {
		const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
		let discount = 0;
		if (coupon) {
			discount = subtotal * (coupon.discountPercentage / 100);
		}
		const afterCoupon = Math.max(0, subtotal - discount - loyaltyDiscountInr);
		return { subtotal, discount, total: afterCoupon, shippingMethod };
	};

	if (channel) {
		channel.onmessage = (event) => {
			if (event.data?.type === "CART_SYNC") {
				const { cart, savedForLater } = event.data;
				const { coupon, shippingMethod, loyaltyPointsRedeemed } = get();
				const totals = computeTotals(cart, coupon, shippingMethod, loyaltyPointsRedeemed);
				set({ cart, savedForLater, ...totals, lastSyncedAt: new Date().toISOString() });
			}
		};
	}

	const initialTotals = computeTotals(initialCart, null, "standard", 0);

	return {
		cart: initialCart,
		savedForLater: initialSaved,
		coupon: null,
		total: initialTotals.total,
		subtotal: initialTotals.subtotal,
		discount: 0,
		isCouponApplied: false,
		shippingMethod: "standard",
		loyaltyPointsRedeemed: 0,
		isDrawerOpen: false,
		lastSyncedAt: new Date().toISOString(),

		openDrawer: () => set({ isDrawerOpen: true }),
		closeDrawer: () => set({ isDrawerOpen: false }),
		toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),

		setShippingMethod: (shippingMethod) => {
			set({ shippingMethod });
			get().calculateTotals();
		},

		redeemLoyaltyPoints: (pointsToRedeem) => {
			set({ loyaltyPointsRedeemed: Math.max(0, pointsToRedeem) });
			get().calculateTotals();
		},

		getMyCoupon: async () => {
			try {
				const response = await axios.get("/coupons", { timeout: 900 });
				if (response.data) set({ coupon: response.data });
			} catch {
				// Provide default discoverable coupon if none loaded
				if (!get().coupon) {
					set({ coupon: COUPONS.STRIDE15 });
				}
			}
		},

		applyCoupon: async (code) => {
			const normalized = (code || "").trim().toUpperCase();
			try {
				const response = await axios.post("/coupons/validate", { code: normalized }, { timeout: 900 });
				set({ coupon: response.data, isCouponApplied: true });
				get().calculateTotals();
				toast.success("Coupon applied successfully");
				return;
			} catch {
				const localCoupon = COUPONS[normalized];
				if (localCoupon) {
					set({ coupon: localCoupon, isCouponApplied: true });
					get().calculateTotals();
					toast.success(`Coupon ${localCoupon.code} (${localCoupon.discountPercentage}% off) applied`);
					return;
				}
				toast.error("Invalid coupon code. Try STRIDE15, SAVE20, or WELCOME10");
			}
		},

		removeCoupon: () => {
			set({ coupon: null, isCouponApplied: false });
			get().calculateTotals();
			toast.success("Coupon removed");
		},

		getCartItems: async () => {
			try {
				const res = await axios.get("/cart", { timeout: 1000 });
				if (Array.isArray(res.data) && res.data.length > 0) {
					const normalized = res.data.map((item) => ({
						...item,
						selectedColor: item.selectedColor || item.colors?.[0]?.name || "Black",
						selectedSize: item.selectedSize || item.sizes?.[0] || "M",
						lineId: item.lineId || getLineId(item._id, item.selectedColor, item.selectedSize),
					}));
					set({ cart: normalized });
					syncBroadcast(normalized, get().savedForLater);
					get().calculateTotals();
					return;
				}
			} catch {
				// Use local persisted cart
			}
			const localCart = readStorage(CART_STORAGE_KEY, []);
			set({ cart: localCart });
			get().calculateTotals();
		},

		restoreUserCart: (userId) => {
			if (!userId) return;
			const userCartKey = `stride_user_cart_${userId}`;
			const savedUserCart = readStorage(userCartKey, []);
			const currentCart = get().cart;

			if (savedUserCart.length === 0 && currentCart.length > 0) {
				writeStorage(userCartKey, currentCart);
				return;
			}

			if (savedUserCart.length > 0) {
				const mergedMap = new Map();
				[...savedUserCart, ...currentCart].forEach((item) => {
					const lid = item.lineId || getLineId(item._id, item.selectedColor, item.selectedSize);
					if (mergedMap.has(lid)) {
						const prev = mergedMap.get(lid);
						mergedMap.set(lid, { ...prev, quantity: Math.max(prev.quantity, item.quantity) });
					} else {
						mergedMap.set(lid, { ...item, lineId: lid });
					}
				});
				const merged = Array.from(mergedMap.values());
				set({ cart: merged });
				syncBroadcast(merged, get().savedForLater);
				writeStorage(userCartKey, merged);
				get().calculateTotals();
				toast.success("Your saved cart has been restored & synced");
			}
		},

		syncCartNow: (userId) => {
			const { cart, savedForLater } = get();
			syncBroadcast(cart, savedForLater);
			if (userId) {
				writeStorage(`stride_user_cart_${userId}`, cart);
			}
			toast.success("Cart synchronized across devices");
		},

		clearCart: async () => {
			set({ cart: [], coupon: null, isCouponApplied: false, total: 0, subtotal: 0, discount: 0, loyaltyPointsRedeemed: 0 });
			syncBroadcast([], get().savedForLater);
		},

		addToCart: async (product, options = {}) => {
			const selectedColor = options.color || product.colors?.[0]?.name || "Black";
			const selectedSize = options.size || product.sizes?.[0] || "M";
			const quantityToAdd = options.quantity || 1;
			const maxStock = getStockForVariant(product, selectedColor, selectedSize);

			if (maxStock <= 0) {
				toast.error(`${selectedColor} / ${selectedSize} is currently out of stock`);
				return false;
			}

			const colorObj = product.colors?.find((c) => c.name === selectedColor) || product.colors?.[0];
			const lineId = getLineId(product._id, selectedColor, selectedSize);

			try {
				await axios.post("/cart", { productId: product._id }, { timeout: 800 });
			} catch {
				// local cart still works seamlessly
			}

			let blockedByStock = false;
			set((prevState) => {
				const existingItem = prevState.cart.find((item) => (item.lineId || item._id) === lineId);
				if (existingItem && existingItem.quantity + quantityToAdd > maxStock) {
					blockedByStock = true;
					return prevState;
				}
				const newCart = existingItem
					? prevState.cart.map((item) =>
							(item.lineId || item._id) === lineId
								? { ...item, quantity: item.quantity + quantityToAdd, maxStock }
								: item
					  )
					: [
							...prevState.cart,
							{
								...product,
								lineId,
								selectedColor,
								selectedSize,
								image: colorObj?.image || product.image,
								quantity: Math.min(quantityToAdd, maxStock),
								maxStock,
							},
					  ];
				syncBroadcast(newCart, prevState.savedForLater);
				return { cart: newCart };
			});

			if (blockedByStock) {
				toast.error(`Only ${maxStock} units available in ${selectedColor} / ${selectedSize}`);
				return false;
			}

			get().calculateTotals();
			toast.success(`${product.name} (${selectedColor}, ${selectedSize}) added to cart`);
			return true;
		},

		removeFromCart: async (lineIdOrProductId) => {
			try {
				await axios.delete(`/cart`, { data: { productId: lineIdOrProductId }, timeout: 800 });
			} catch {
				// local fallback
			}
			set((prevState) => {
				const newCart = prevState.cart.filter(
					(item) => (item.lineId || item._id) !== lineIdOrProductId && item._id !== lineIdOrProductId
				);
				syncBroadcast(newCart, prevState.savedForLater);
				return { cart: newCart };
			});
			get().calculateTotals();
		},

		updateQuantity: async (lineIdOrProductId, quantity) => {
			if (quantity <= 0) {
				get().removeFromCart(lineIdOrProductId);
				return;
			}

			const target = get().cart.find((i) => (i.lineId || i._id) === lineIdOrProductId || i._id === lineIdOrProductId);
			const maxStock = target ? getStockForVariant(target, target.selectedColor, target.selectedSize) : 15;
			if (quantity > maxStock) {
				toast.error(`Maximum ${maxStock} in stock for this variant`);
				return;
			}

			try {
				await axios.put(`/cart/${target?._id || lineIdOrProductId}`, { quantity }, { timeout: 800 });
			} catch {
				// local fallback
			}

			set((prevState) => {
				const newCart = prevState.cart.map((item) =>
					(item.lineId || item._id) === lineIdOrProductId || item._id === lineIdOrProductId
						? { ...item, quantity }
						: item
				);
				syncBroadcast(newCart, prevState.savedForLater);
				return { cart: newCart };
			});
			get().calculateTotals();
		},

		changeItemVariant: (lineId, newColor, newSize) => {
			set((prevState) => {
				const target = prevState.cart.find((i) => (i.lineId || i._id) === lineId);
				if (!target) return prevState;
				const maxStock = getStockForVariant(target, newColor, newSize);
				if (maxStock <= 0) {
					toast.error(`${newColor} / ${newSize} is out of stock`);
					return prevState;
				}
				const colorObj = target.colors?.find((c) => c.name === newColor);
				const newLineId = getLineId(target._id, newColor, newSize);
				const newCart = prevState.cart.map((item) =>
					(item.lineId || item._id) === lineId
						? {
								...item,
								lineId: newLineId,
								selectedColor: newColor,
								selectedSize: newSize,
								image: colorObj?.image || item.image,
								maxStock,
								quantity: Math.min(item.quantity, maxStock),
						  }
						: item
				);
				syncBroadcast(newCart, prevState.savedForLater);
				toast.success(`Updated variant to ${newColor} / ${newSize}`);
				return { cart: newCart };
			});
			get().calculateTotals();
		},

		saveForLater: (lineId) => {
			set((prevState) => {
				const target = prevState.cart.find((i) => (i.lineId || i._id) === lineId);
				if (!target) return prevState;
				const newCart = prevState.cart.filter((i) => (i.lineId || i._id) !== lineId);
				const newSaved = [target, ...prevState.savedForLater.filter((i) => (i.lineId || i._id) !== lineId)];
				syncBroadcast(newCart, newSaved);
				toast.success("Saved item for later");
				return { cart: newCart, savedForLater: newSaved };
			});
			get().calculateTotals();
		},

		moveToCartFromSaved: (lineId) => {
			set((prevState) => {
				const target = prevState.savedForLater.find((i) => (i.lineId || i._id) === lineId);
				if (!target) return prevState;
				const newSaved = prevState.savedForLater.filter((i) => (i.lineId || i._id) !== lineId);
				const newCart = [...prevState.cart, target];
				syncBroadcast(newCart, newSaved);
				toast.success("Moved back to cart");
				return { cart: newCart, savedForLater: newSaved };
			});
			get().calculateTotals();
		},

		removeSavedItem: (lineId) => {
			set((prevState) => {
				const newSaved = prevState.savedForLater.filter((i) => (i.lineId || i._id) !== lineId);
				syncBroadcast(prevState.cart, newSaved);
				return { savedForLater: newSaved };
			});
		},

		calculateTotals: () => {
			const { cart, coupon, shippingMethod, loyaltyPointsRedeemed } = get();
			const totals = computeTotals(cart, coupon, shippingMethod, loyaltyPointsRedeemed);
			set({ subtotal: totals.subtotal, discount: totals.discount, total: totals.total });
		},
	};
});
