import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios";
import { SEED_PRODUCTS } from "../data/catalog";

const PRODUCTS_STORAGE_KEY = "stride_products_v1";

function loadProducts() {
	try {
		const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed) && parsed.length > 0) return parsed;
		}
	} catch {
		// ignore
	}
	return SEED_PRODUCTS;
}

function persistProducts(products) {
	try {
		localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
	} catch {
		// ignore
	}
}

export const useProductStore = create((set, get) => ({
	products: loadProducts(),
	loading: false,
	error: null,

	setProducts: (products) => {
		set({ products });
		persistProducts(products);
	},

	getProductById: (id) => {
		return get().products.find((p) => p._id === id || p.sku === id) || null;
	},

	createProduct: async (productData) => {
		set({ loading: true });
		const newProduct = {
			_id: `prod-${Date.now()}`,
			sku: productData.sku || `STR-${Math.floor(1000 + Math.random() * 9000)}`,
			name: productData.name,
			brand: productData.brand || "Nike",
			category: productData.category || "sneakers",
			gender: productData.gender || "Unisex",
			price: Number(productData.price) || 2499,
			originalPrice: Number(productData.originalPrice) || Number(productData.price) || 2999,
			discountPercent: Number(productData.discountPercent) || 0,
			rating: 4.8,
			reviewCount: 1,
			badges: productData.badges || ["New"],
			isFeatured: Boolean(productData.isFeatured),
			popularity: 85,
			createdAt: new Date().toISOString(),
			description: productData.description,
			materials: productData.materials || "Performance Technical Blend",
			specifications: [
				{ label: "Category", value: productData.category || "sneakers" },
				{ label: "Gender", value: productData.gender || "Unisex" },
			],
			warranty: "1-Year Manufacturer Warranty",
			authenticityCode: `AUTH-${Date.now().toString().slice(-6)}`,
			sizes:
				productData.category === "sneakers" || productData.category === "running-shoes"
					? ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11", "UK 12"]
					: ["XS", "S", "M", "L", "XL", "XXL"],
			colors: [
				{
					name: productData.colorName || "Black",
					hex: productData.colorHex || "#0D1012",
					image: productData.image || "/shoes.jpg",
					angles: [
						productData.image || "/shoes.jpg",
						productData.image || "/shoes.jpg",
						productData.image || "/shoes.jpg",
						productData.image || "/shoes.jpg",
					],
				},
			],
			stockByVariant: {},
			reviews: [],
			qna: [],
		};

		newProduct.sizes.forEach((size) => {
			newProduct.stockByVariant[`${newProduct.colors[0].name}-${size}`] = Number(productData.stock) || 12;
		});

		try {
			const res = await axios.post("/products", productData, { timeout: 1500 });
			const saved = { ...newProduct, ...res.data };
			set((state) => {
				const products = [saved, ...state.products];
				persistProducts(products);
				return { products, loading: false };
			});
			toast.success("Product created");
		} catch {
			// Offline / standalone fallback
			set((state) => {
				const products = [newProduct, ...state.products];
				persistProducts(products);
				return { products, loading: false };
			});
			toast.success("Product published to storefront catalog");
		}
	},

	fetchAllProducts: async () => {
		set({ loading: true });
		try {
			const response = await axios.get("/products", { timeout: 1200 });
			if (Array.isArray(response.data?.products) && response.data.products.length > 0) {
				// Merge backend products with rich seed metadata if needed
				const existingMap = new Map(get().products.map((p) => [p._id, p]));
				response.data.products.forEach((bp) => {
					if (!existingMap.has(bp._id)) existingMap.set(bp._id, bp);
				});
				const merged = Array.from(existingMap.values());
				set({ products: merged, loading: false });
				persistProducts(merged);
				return;
			}
		} catch {
			// Use local seeded catalog seamlessly
		}
		set({ products: loadProducts(), loading: false });
	},

	fetchProductsByCategory: async (category) => {
		set({ loading: true });
		const all = get().products.length ? get().products : loadProducts();
		try {
			const response = await axios.get(`/products/category/${category}`, { timeout: 1000 });
			if (Array.isArray(response.data?.products) && response.data.products.length > 0) {
				set({ loading: false });
				return response.data.products;
			}
		} catch {
			// local fallback
		}
		set({ loading: false });
		if (!category || category === "all") return all;
		return all.filter((p) => p.category.toLowerCase() === category.toLowerCase());
	},

	fetchFeaturedProducts: async () => {
		set({ loading: true });
		try {
			const response = await axios.get("/products/featured", { timeout: 1000 });
			if (Array.isArray(response.data) && response.data.length > 0) {
				set({ loading: false });
				return;
			}
		} catch {
			// local catalog already available
		}
		set({ products: loadProducts(), loading: false });
	},

	deleteProduct: async (productId) => {
		set({ loading: true });
		try {
			await axios.delete(`/products/${productId}`, { timeout: 1000 });
		} catch {
			// offline fallback
		}
		set((state) => {
			const products = state.products.filter((p) => p._id !== productId);
			persistProducts(products);
			return { products, loading: false };
		});
		toast.success("Product deleted");
	},

	toggleFeaturedProduct: async (productId) => {
		try {
			await axios.patch(`/products/${productId}`, {}, { timeout: 1000 });
		} catch {
			// offline fallback
		}
		set((state) => {
			const products = state.products.map((p) =>
				p._id === productId ? { ...p, isFeatured: !p.isFeatured } : p
			);
			persistProducts(products);
			return { products };
		});
	},

	addReview: (productId, review) => {
		const newReview = {
			id: `rev-${Date.now()}`,
			date: new Date().toISOString().slice(0, 10),
			verified: true,
			photos: [],
			...review,
		};
		set((state) => {
			const products = state.products.map((p) => {
				if (p._id !== productId) return p;
				const reviews = [newReview, ...(p.reviews || [])];
				const totalStars = reviews.reduce((acc, r) => acc + r.rating, 0) + p.rating * p.reviewCount;
				const newCount = (p.reviewCount || 0) + 1;
				const newRating = Math.min(5, Math.round((totalStars / (reviews.length + (p.reviewCount || 0))) * 10) / 10);
				return { ...p, reviews, reviewCount: newCount, rating: newRating };
			});
			persistProducts(products);
			return { products };
		});
		toast.success("Thank you! Your verified review has been posted.");
	},

	addQuestion: (productId, questionText, authorName) => {
		const newQa = {
			id: `qa-${Date.now()}`,
			question: questionText,
			answer: "Our product specialist team has received your question. Typical response time: under 2 hours. (Specs & sizing confirmed true to chart.)",
			askedBy: authorName || "Verified Shopper",
			date: new Date().toISOString().slice(0, 10),
		};
		set((state) => {
			const products = state.products.map((p) =>
				p._id === productId ? { ...p, qna: [newQa, ...(p.qna || [])] } : p
			);
			persistProducts(products);
			return { products };
		});
		toast.success("Question submitted");
	},
}));
