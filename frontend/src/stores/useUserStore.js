import { create } from "zustand";
import axios from "../lib/axios";
import { toast } from "react-hot-toast";
import { useCartStore } from "./useCartStore";

// Purge legacy local-only auth keys so old unverified sessions cannot bypass authentication.
const LEGACY_USER_KEY = "stride_user_account_v1";
const LEGACY_ACCOUNTS_DB_KEY = "stride_accounts_db_v1";

function clearLegacyAuthStorage() {
	try {
		localStorage.removeItem(LEGACY_USER_KEY);
		localStorage.removeItem(LEGACY_ACCOUNTS_DB_KEY);
	} catch {
		// ignore storage errors
	}
}

function normalizeProfile(raw) {
	if (!raw || !raw._id || !raw.email) return null;
	return {
		_id: raw._id,
		name: raw.name || "",
		email: raw.email,
		phone: raw.phone || "",
		role: raw.role === "admin" ? "admin" : "customer",
		emailVerified: Boolean(raw.emailVerified),
		phoneVerified: Boolean(raw.phoneVerified),
		mfaEnabled: Boolean(raw.mfaEnabled),
		provider: raw.provider || "email",
		loyaltyPoints: Number(raw.loyaltyPoints || 0),
		loyaltyTier: raw.loyaltyTier || "Member",
		addresses: Array.isArray(raw.addresses) ? raw.addresses : [],
		orders: Array.isArray(raw.orders) ? raw.orders : [],
		preferences: {
			preferredGender: "Unisex",
			shoeSize: "UK 9",
			apparelSize: "M",
			favoriteBrands: [],
			currencyCountry: "IN",
			...(raw.preferences || {}),
		},
		notifications: {
			orderUpdates: true,
			priceDrops: false,
			backInStock: false,
			smsAlerts: false,
			marketingEmails: false,
			...(raw.notifications || {}),
		},
		privacy: {
			personalizedCollections: true,
			analyticsTracking: false,
			abTestingParticipation: false,
			publicWishlist: false,
			...(raw.privacy || {}),
		},
	};
}

function extractErrorMessage(err, fallback) {
	const msg = err?.response?.data?.message;
	if (typeof msg === "string" && msg.trim()) return msg;
	if (err?.code === "ECONNABORTED" || !err?.response) {
		return "Cannot reach the authentication server. Please make sure the backend is running.";
	}
	return fallback;
}

clearLegacyAuthStorage();

export const useUserStore = create((set, get) => ({
	user: null,
	loading: false,
	checkingAuth: true,

	signup: async ({ name, email, password, confirmPassword, phone }) => {
		set({ loading: true });

		if (password !== confirmPassword) {
			set({ loading: false });
			toast.error("Passwords do not match");
			return false;
		}

		if (!password || password.length < 12) {
			set({ loading: false });
			toast.error("Password must be at least 12 characters long");
			return false;
		}

		try {
			const payload = {
				name: name.trim(),
				email: email.trim(),
				password,
			};
			if (phone && phone.trim()) {
				payload.phone = phone.trim();
			}
			const res = await axios.post("/auth/signup", payload, { timeout: 10000 });
			const profile = normalizeProfile(res.data);
			if (!profile) {
				set({ loading: false });
				toast.error("Unexpected response from authentication server");
				return false;
			}
			clearLegacyAuthStorage();
			set({ user: profile, loading: false, checkingAuth: false });
			useCartStore.getState().getCartItems();
			toast.success("Account created successfully!");
			return true;
		} catch (err) {
			set({ loading: false });
			toast.error(extractErrorMessage(err, "Unable to create account"));
			return false;
		}
	},

	login: async (email, password, { requireAdmin = false } = {}) => {
		set({ loading: true });

		const trimmedEmail = (email || "").trim();
		if (!trimmedEmail || !password) {
			set({ loading: false });
			toast.error("Please enter both your email and password");
			return "ERROR";
		}

		try {
			const res = await axios.post(
				"/auth/login",
				{ email: trimmedEmail, password },
				{ timeout: 10000 }
			);
			const profile = normalizeProfile(res.data);
			if (!profile) {
				set({ loading: false });
				toast.error("Authentication failed. Please try again.");
				return "ERROR";
			}

			if (requireAdmin && profile.role !== "admin") {
				try {
					await axios.post("/auth/logout", {}, { timeout: 5000 });
				} catch {
					// ignore logout cleanup error
				}
				set({ user: null, loading: false });
				toast.error("Administrator access required. This account is not an admin.");
				return "ERROR";
			}

			clearLegacyAuthStorage();
			set({ user: profile, loading: false, checkingAuth: false });
			useCartStore.getState().getCartItems();
			toast.success(`Welcome back, ${profile.name}`);
			return "OK";
		} catch (err) {
			set({ user: null, loading: false });
			toast.error(extractErrorMessage(err, "Invalid email or password"));
			return "ERROR";
		}
	},

	logout: async () => {
		try {
			await axios.post("/auth/logout", {}, { timeout: 5000 });
		} catch {
			// ignore network errors during sign-out cleanup
		}
		clearLegacyAuthStorage();
		set({ user: null });
		useCartStore.getState().getCartItems();
		toast.success("Logged out");
	},

	checkAuth: async () => {
		clearLegacyAuthStorage();
		set({ checkingAuth: true });
		try {
			const response = await axios.get("/auth/profile", { timeout: 5000 });
			const profile = normalizeProfile(response.data);
			set({ user: profile, checkingAuth: false });
		} catch {
			set({ user: null, checkingAuth: false });
		}
	},

	refreshToken: async () => {
		const response = await axios.post("/auth/refresh-token", {}, { timeout: 5000 });
		const profile = normalizeProfile(response.data);
		if (profile) set({ user: profile });
		return response.data;
	},

	updateProfile: async (patch) => {
		try {
			const res = await axios.patch("/auth/profile", patch, { timeout: 8000 });
			const profile = normalizeProfile(res.data);
			if (profile) set({ user: profile });
			toast.success("Profile updated");
		} catch (err) {
			toast.error(extractErrorMessage(err, "Unable to update profile"));
		}
	},

	verifyContact: () => {
		toast("Email and phone verification require server messaging configuration.");
	},

	toggleMfa: () => {
		toast("Two-factor authentication is not yet configured on this server.");
	},

	addAddress: async (address) => {
		try {
			const res = await axios.post(
				"/auth/addresses",
				{ ...address, country: address.country || "IN" },
				{ timeout: 8000 }
			);
			const profile = normalizeProfile(res.data);
			if (profile) set({ user: profile });
			toast.success("Address saved");
		} catch (err) {
			toast.error(extractErrorMessage(err, "Unable to save address"));
		}
	},

	setDefaultAddress: async (addressId) => {
		try {
			const res = await axios.patch(`/auth/addresses/${encodeURIComponent(addressId)}/default`, {}, { timeout: 8000 });
			const profile = normalizeProfile(res.data);
			if (profile) set({ user: profile });
			toast.success("Default shipping address updated");
		} catch (err) {
			toast.error(extractErrorMessage(err, "Unable to update default address"));
		}
	},

	deleteAddress: async (addressId) => {
		try {
			const res = await axios.delete(`/auth/addresses/${encodeURIComponent(addressId)}`, { timeout: 8000 });
			const profile = normalizeProfile(res.data);
			if (profile) set({ user: profile });
			toast.success("Address removed");
		} catch (err) {
			toast.error(extractErrorMessage(err, "Unable to remove address"));
		}
	},

	updatePreferences: async (prefs) => {
		try {
			const res = await axios.patch("/auth/profile", { preferences: prefs }, { timeout: 8000 });
			const profile = normalizeProfile(res.data);
			if (profile) set({ user: profile });
			toast.success("Preferences saved");
		} catch (err) {
			toast.error(extractErrorMessage(err, "Unable to save preferences"));
		}
	},

	updateNotificationPrefs: async (notifPrefs) => {
		try {
			const res = await axios.patch("/auth/profile", { notifications: notifPrefs }, { timeout: 8000 });
			const profile = normalizeProfile(res.data);
			if (profile) set({ user: profile });
			toast.success("Notification preferences saved");
		} catch (err) {
			toast.error(extractErrorMessage(err, "Unable to save notification preferences"));
		}
	},

	updatePrivacySettings: async (privacyPatch) => {
		try {
			const res = await axios.patch("/auth/profile", { privacy: privacyPatch }, { timeout: 8000 });
			const profile = normalizeProfile(res.data);
			if (profile) set({ user: profile });
			toast.success("Privacy settings updated");
		} catch (err) {
			toast.error(extractErrorMessage(err, "Unable to update privacy settings"));
		}
	},

	recordOrder: (order) => {
		set((s) => {
			if (!s.user) return s;
			return { user: { ...s.user, orders: [order, ...(s.user.orders || [])] } };
		});
	},

	exportUserData: () => {
		const user = get().user;
		if (!user) return;
		const payload = {
			exportedAt: new Date().toISOString(),
			account: user,
			cart: useCartStore.getState().cart,
		};
		const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `stride-account-data-${user._id}.json`;
		a.click();
		URL.revokeObjectURL(url);
		toast.success("Personal data exported (JSON)");
	},

	deleteAccount: async () => {
		toast("Account deletion must be performed by an administrator on this server.");
	},
}));
