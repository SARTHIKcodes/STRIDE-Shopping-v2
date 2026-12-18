import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import LoadingSpinner from "./components/LoadingSpinner";
import HomePage from "./pages/HomePage";
import ShoppingAssistant from "./components/assistant/ShoppingAssistant";
import DiscoveryQuickViewModal from "./discovery/DiscoveryQuickViewModal";

import { useUserStore } from "./stores/useUserStore";
import { useCartStore } from "./stores/useCartStore";
import { useStorefrontStore } from "./stores/useStorefrontStore";
import { useThemeStore } from "./stores/useThemeStore";

// Route-level code splitting for fast initial bundle load
const DiscoveryPage = lazy(() => import("./pages/DiscoveryPage"));
const ComparePage = lazy(() => import("./pages/ComparePage"));
const ShoppingToolsPage = lazy(() => import("./pages/ShoppingToolsPage"));
const CatalogPage = lazy(() => import("./pages/CatalogPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const CartPage = lazy(() => import("./pages/CartPage"));
const WishlistPage = lazy(() => import("./pages/WishlistPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignUpPage = lazy(() => import("./pages/SignUpPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const PurchaseSuccessPage = lazy(() => import("./pages/PurchaseSuccessPage"));
const PurchaseCancelPage = lazy(() => import("./pages/PurchaseCancelPage"));

function App() {
	const { user, checkAuth, checkingAuth } = useUserStore();
	const { getCartItems } = useCartStore();
	const { setCountry } = useStorefrontStore();
	const { theme, initializeTheme } = useThemeStore();

	useEffect(() => {
		initializeTheme();
	}, [initializeTheme]);

	useEffect(() => {
		document.documentElement.classList.toggle("dark", theme === "dark");
		document.documentElement.dataset.theme = theme;
		document
			.querySelector('meta[name="theme-color"]')
			?.setAttribute("content", theme === "dark" ? "#0b1120" : "#ffffff");
	}, [theme]);

	useEffect(() => {
		checkAuth();
	}, [checkAuth]);

	useEffect(() => {
		getCartItems();
	}, [getCartItems, user]);

	useEffect(() => {
		if (user?.preferences?.currencyCountry) {
			setCountry(user.preferences.currencyCountry);
		}
	}, [user?.preferences?.currencyCountry, setCountry]);

	return (
		<div className='min-h-screen flex flex-col bg-white dark:bg-[#0B1120] text-[#0D1012] dark:text-[#F3F4F6] transition-colors'>
			{/* Accessibility: Skip to main content */}
			<a
				href='#main-content'
				className='sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0D1012] focus:text-white focus:rounded focus:font-bold focus:text-xs'
			>
				Skip to main content
			</a>

			<Navbar />
			<CartDrawer />

			<main id='main-content' className='flex-1' tabIndex={-1}>
				<Suspense fallback={<LoadingSpinner />}>
					<Routes>
						<Route path='/' element={<HomePage />} />
						<Route path='/discover' element={<DiscoveryPage />} />
                        <Route path='/compare' element={<ComparePage />} />
                        <Route path='/shopping-tools' element={<ShoppingToolsPage />} />
                        <Route path='/shop' element={<CatalogPage />} />
						<Route path='/category/:category' element={<CatalogPage />} />
						<Route path='/product/:id' element={<ProductDetailPage />} />
						<Route path='/cart' element={<CartPage />} />
						<Route path='/wishlist' element={<WishlistPage />} />
						<Route
							path='/account'
							element={checkingAuth ? <LoadingSpinner /> : user ? <AccountPage /> : <Navigate to='/login' replace />}
						/>
						<Route
							path='/signup'
							element={!user ? <SignUpPage /> : <Navigate to={user.role === "admin" ? "/secret-dashboard" : "/account"} replace />}
						/>
						<Route
							path='/login'
							element={!user ? <LoginPage /> : <Navigate to={user.role === "admin" ? "/secret-dashboard" : "/account"} replace />}
						/>
						<Route
							path='/secret-dashboard'
							element={checkingAuth ? <LoadingSpinner /> : user?.role === "admin" ? <AdminPage /> : <Navigate to='/login' replace />}
						/>
						<Route path='/purchase-success' element={<PurchaseSuccessPage />} />
						<Route path='/purchase-cancel' element={<PurchaseCancelPage />} />
					</Routes>
				</Suspense>
			</main>

			<Footer />
            <ShoppingAssistant />
            <DiscoveryQuickViewModal />
			<Toaster
				position='bottom-right'
				toastOptions={{
					style: {
						background: theme === "dark" ? "#1F2937" : "#0D1012",
						color: "#FFFFFF",
						fontSize: "13px",
						borderRadius: "6px",
					},
				}}
			/>
		</div>
	);
}

export default App;
