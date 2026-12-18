import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
	User,
	MapPin,
	Package,
	Heart,
	Sliders,
	Bell,
	Shield,
	Sparkles,
	CheckCircle2,
	Download,
	Trash2,
	LogOut,
	Plus,
} from "lucide-react";
import { useUserStore } from "../stores/useUserStore";
import { useWishlistStore } from "../stores/useWishlistStore";
import { useStorefrontStore } from "../stores/useStorefrontStore";
import { COUNTRIES, formatPrice } from "../lib/currency";

const TABS = [
	{ id: "profile", label: "Profile & Security", icon: User },
	{ id: "addresses", label: "Addresses", icon: MapPin },
	{ id: "orders", label: "Orders", icon: Package },
	{ id: "preferences", label: "Preferences & Loyalty", icon: Sliders },
	{ id: "notifications", label: "Notifications", icon: Bell },
	{ id: "privacy", label: "Privacy & Data", icon: Shield },
];

const AccountPage = () => {
	const {
		user,
		logout,
		updateProfile,
		verifyContact,
		toggleMfa,
		addAddress,
		setDefaultAddress,
		deleteAddress,
		updatePreferences,
		updateNotificationPrefs,
		updatePrivacySettings,
		exportUserData,
		deleteAccount,
	} = useUserStore();
	const { items: wishlistItems } = useWishlistStore();
	const { country, setCountry } = useStorefrontStore();
	const navigate = useNavigate();

	const [activeTab, setActiveTab] = useState("profile");
	const [nameInput, setNameInput] = useState(user?.name || "");
	const [phoneInput, setPhoneInput] = useState(user?.phone || "");
	const [newAddr, setNewAddr] = useState({
		label: "Home",
		fullName: user?.name || "",
		phone: user?.phone || "",
		line1: "",
		city: "",
		state: "",
		postalCode: "",
		isDefault: false,
	});
	const [deleteConfirm, setDeleteConfirm] = useState("");

	if (!user) return null;

	const handleProfileSave = (e) => {
		e.preventDefault();
		updateProfile({ name: nameInput, phone: phoneInput });
	};

	const handleAddAddress = (e) => {
		e.preventDefault();
		if (!newAddr.line1.trim() || !newAddr.city.trim()) return;
		addAddress(newAddr);
		setNewAddr({
			label: "Work",
			fullName: user.name,
			phone: user.phone,
			line1: "",
			city: "",
			state: "",
			postalCode: "",
			isDefault: false,
		});
	};

	return (
		<div className='bg-[#F7F8FA] min-h-screen py-10'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8'>
				{/* Top Profile Header */}
				<div className='bg-[#0D1012] text-white rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6'>
					<div className='space-y-1'>
						<div className='flex items-center gap-2'>
							<span className='px-2.5 py-0.5 bg-[#007DB5] text-white text-[11px] font-bold uppercase tracking-wider rounded'>
								{user.loyaltyTier}
							</span>
							{user.role === "admin" && (
								<Link
									to='/secret-dashboard'
									className='px-2.5 py-0.5 bg-[#BF2E35] text-white text-[11px] font-bold uppercase tracking-wider rounded'
								>
									Admin Studio
								</Link>
							)}
						</div>
						<h1 className='font-display text-3xl sm:text-4xl font-extrabold uppercase'>{user.name}</h1>
						<p className='text-xs text-white/75'>{user.email}</p>
					</div>

					<div className='flex flex-wrap items-center gap-4'>
						<div className='bg-white/10 border border-white/15 rounded-lg px-4 py-3'>
							<p className='text-[11px] uppercase tracking-wider text-white/70 flex items-center gap-1'>
								<Sparkles className='w-3.5 h-3.5 text-[#007DB5]' /> Loyalty Balance
							</p>
							<p className='font-display text-2xl font-extrabold'>{user.loyaltyPoints} pts</p>
						</div>

						<Link
							to='/wishlist'
							className='bg-white/10 border border-white/15 hover:bg-white/20 rounded-lg px-4 py-3 transition-colors'
						>
							<p className='text-[11px] uppercase tracking-wider text-white/70 flex items-center gap-1'>
								<Heart className='w-3.5 h-3.5 text-[#BF2E35]' /> Wishlist
							</p>
							<p className='font-display text-2xl font-extrabold'>{wishlistItems.length} saved</p>
						</Link>

						<button
							type='button'
							onClick={() => {
								logout();
								navigate("/");
							}}
							className='inline-flex items-center gap-1.5 px-4 py-2.5 border border-white/25 hover:bg-white hover:text-[#0D1012] rounded text-xs font-bold uppercase tracking-wider transition-colors'
						>
							<LogOut className='w-4 h-4' /> Logout
						</button>
					</div>
				</div>

				{/* Tabs + Content */}
				<div className='grid grid-cols-1 lg:grid-cols-12 gap-8'>
					<nav className='lg:col-span-3 space-y-1' aria-label='Account sections'>
						{TABS.map((t) => (
							<button
								key={t.id}
								type='button'
								onClick={() => setActiveTab(t.id)}
								className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
									activeTab === t.id
										? "bg-[#0D1012] text-white"
										: "bg-white border border-[#E5E7EB] text-[#0D1012] hover:border-[#0D1012]"
								}`}
							>
								<t.icon className='w-4 h-4' />
								<span>{t.label}</span>
							</button>
						))}
					</nav>

					<div className='lg:col-span-9 bg-white border border-[#E5E7EB] rounded-lg p-6 space-y-6'>
						{/* PROFILE & SECURITY */}
						{activeTab === "profile" && (
							<div className='space-y-6'>
								<h2 className='font-display text-2xl font-extrabold uppercase'>Personal Profile & Security</h2>
								<form onSubmit={handleProfileSave} className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
									<div>
										<label className='block text-xs font-bold uppercase mb-1'>Full Name</label>
										<input
											type='text'
											value={nameInput}
											onChange={(e) => setNameInput(e.target.value)}
											className='w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded'
										/>
									</div>
									<div>
										<label className='block text-xs font-bold uppercase mb-1'>Phone Number</label>
										<input
											type='tel'
											value={phoneInput}
											onChange={(e) => setPhoneInput(e.target.value)}
											className='w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded'
										/>
									</div>
									<div className='sm:col-span-2'>
										<button
											type='submit'
											className='px-5 py-2.5 bg-[#0D1012] hover:bg-[#007DB5] text-white text-xs font-bold uppercase tracking-wider rounded'
										>
											Save Profile
										</button>
									</div>
								</form>

								<div className='pt-5 border-t border-[#E5E7EB] space-y-3'>
									<h3 className='text-sm font-bold uppercase tracking-wider'>Verification & Multi-Factor Auth</h3>
									<div className='grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs'>
										<div className='p-3.5 border border-[#E5E7EB] rounded-lg flex flex-col justify-between gap-2'>
											<span className='font-bold'>Email Verification</span>
											{user.emailVerified ? (
												<span className='text-[#007DB5] font-semibold inline-flex items-center gap-1'>
													<CheckCircle2 className='w-4 h-4' /> Verified
												</span>
											) : (
												<button
													type='button'
													onClick={() => verifyContact("email")}
													className='py-1.5 bg-[#0D1012] text-white font-bold rounded'
												>
													Verify Email Now
												</button>
											)}
										</div>

										<div className='p-3.5 border border-[#E5E7EB] rounded-lg flex flex-col justify-between gap-2'>
											<span className='font-bold'>Phone Verification</span>
											{user.phoneVerified ? (
												<span className='text-[#007DB5] font-semibold inline-flex items-center gap-1'>
													<CheckCircle2 className='w-4 h-4' /> Verified
												</span>
											) : (
												<button
													type='button'
													onClick={() => verifyContact("phone")}
													className='py-1.5 bg-[#0D1012] text-white font-bold rounded'
												>
													Send OTP & Verify
												</button>
											)}
										</div>

										<div className='p-3.5 border border-[#E5E7EB] rounded-lg flex flex-col justify-between gap-2'>
											<span className='font-bold'>Multi-Factor Auth (2FA)</span>
											<button
												type='button'
												onClick={toggleMfa}
												className={`py-1.5 font-bold rounded ${
													user.mfaEnabled
														? "bg-[#007DB5] text-white"
														: "bg-[#F7F8FA] border border-[#E5E7EB] text-[#0D1012]"
												}`}
											>
												{user.mfaEnabled ? "Enabled (Click to Disable)" : "Enable 2FA"}
											</button>
										</div>
									</div>
								</div>
							</div>
						)}

						{/* ADDRESSES */}
						{activeTab === "addresses" && (
							<div className='space-y-6'>
								<h2 className='font-display text-2xl font-extrabold uppercase'>Saved Addresses</h2>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
									{(user.addresses || []).map((addr) => (
										<div
											key={addr.id}
											className={`p-4 rounded-lg border space-y-2 ${
												addr.isDefault ? "border-[#0D1012] bg-[#F7F8FA]" : "border-[#E5E7EB]"
											}`}
										>
											<div className='flex items-center justify-between'>
												<span className='text-xs font-bold uppercase tracking-wider'>{addr.label}</span>
												{addr.isDefault && (
													<span className='px-2 py-0.5 bg-[#0D1012] text-white text-[10px] font-bold uppercase rounded'>
														Default Shipping
													</span>
												)}
											</div>
											<p className='text-sm font-bold'>{addr.fullName}</p>
											<p className='text-xs text-[#767A7F]'>
												{addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
											</p>
											<p className='text-xs text-[#767A7F]'>{addr.phone}</p>
											<div className='flex gap-3 pt-1 text-xs font-bold'>
												{!addr.isDefault && (
													<button
														type='button'
														onClick={() => setDefaultAddress(addr.id)}
														className='text-[#007DB5] hover:underline'
													>
														Set as Default
													</button>
												)}
												<button
													type='button'
													onClick={() => deleteAddress(addr.id)}
													className='text-[#BF2E35] hover:underline'
												>
													Delete
												</button>
											</div>
										</div>
									))}
								</div>

								<form onSubmit={handleAddAddress} className='p-4 bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg space-y-3'>
									<h3 className='text-xs font-bold uppercase tracking-wider flex items-center gap-1'>
										<Plus className='w-3.5 h-3.5' /> Add New Shipping Address
									</h3>
									<div className='grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs'>
										<input
											type='text'
											placeholder='Label (Home / Office)'
											value={newAddr.label}
											onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
											className='px-3 py-2 bg-white border border-[#E5E7EB] rounded'
										/>
										<input
											type='text'
											required
											placeholder='Street address'
											value={newAddr.line1}
											onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
											className='px-3 py-2 bg-white border border-[#E5E7EB] rounded sm:col-span-2'
										/>
										<input
											type='text'
											required
											placeholder='City'
											value={newAddr.city}
											onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
											className='px-3 py-2 bg-white border border-[#E5E7EB] rounded'
										/>
										<input
											type='text'
											placeholder='State'
											value={newAddr.state}
											onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
											className='px-3 py-2 bg-white border border-[#E5E7EB] rounded'
										/>
										<input
											type='text'
											required
											placeholder='PIN / ZIP Code'
											value={newAddr.postalCode}
											onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
											className='px-3 py-2 bg-white border border-[#E5E7EB] rounded'
										/>
									</div>
									<div className='flex items-center justify-between'>
										<label className='flex items-center gap-2 text-xs'>
											<input
												type='checkbox'
												checked={newAddr.isDefault}
												onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })}
												className='accent-[#0D1012]'
											/>
											Set as default shipping address
										</label>
										<button
											type='submit'
											className='px-4 py-2 bg-[#0D1012] text-white text-xs font-bold uppercase rounded'
										>
											Save Address
										</button>
									</div>
								</form>
							</div>
						)}

						{/* ORDER HISTORY */}
						{activeTab === "orders" && (
							<div className='space-y-4'>
								<h2 className='font-display text-2xl font-extrabold uppercase'>Order History</h2>
								{(user.orders || []).length === 0 ? (
									<p className='text-sm text-[#767A7F]'>No orders placed yet.</p>
								) : (
									user.orders.map((ord) => (
										<div key={ord.id} className='border border-[#E5E7EB] rounded-lg p-4 space-y-3'>
											<div className='flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB] text-xs'>
												<div className='flex items-center gap-3'>
													<span className='font-mono font-bold text-[#0D1012]'>{ord.id}</span>
													<span className='text-[#767A7F]'>{ord.date}</span>
												</div>
												<span className='px-2.5 py-0.5 bg-[#007DB5]/10 text-[#007DB5] font-bold rounded'>
													{ord.status}
												</span>
											</div>
											<div className='space-y-2'>
												{ord.items.map((item, idx) => (
													<div key={idx} className='flex items-center gap-3 text-xs'>
														<img src={item.image} alt={item.name} className='w-12 h-12 rounded object-cover' />
														<div className='flex-1'>
															<p className='font-bold text-[#0D1012]'>{item.name}</p>
															<p className='text-[#767A7F]'>
																{item.color} · {item.size} × {item.quantity}
															</p>
														</div>
														<span className='font-bold'>{formatPrice(item.price, country)}</span>
													</div>
												))}
											</div>
											<div className='flex justify-between items-center pt-2 border-t border-[#E5E7EB] text-xs'>
												<span className='text-[#767A7F]'>Tracking: {ord.trackingCode}</span>
												<span className='font-bold text-sm text-[#0D1012]'>
													Total: {formatPrice(ord.totalInr, country)}
												</span>
											</div>
										</div>
									))
								)}
							</div>
						)}

						{/* PREFERENCES & LOYALTY */}
						{activeTab === "preferences" && (
							<div className='space-y-6'>
								<h2 className='font-display text-2xl font-extrabold uppercase'>Saved Preferences & Loyalty</h2>
								<div className='p-4 bg-[#0D1012] text-white rounded-lg flex flex-wrap items-center justify-between gap-4'>
									<div>
										<p className='text-xs uppercase tracking-wider text-white/70'>STRIDE Club Status</p>
										<p className='font-display text-2xl font-extrabold uppercase'>
											{user.loyaltyTier} · {user.loyaltyPoints} Points
										</p>
									</div>
									<p className='text-xs text-white/75'>Redeem points directly in your shopping bag for instant savings.</p>
								</div>

								<div className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs'>
									<div>
										<label className='block font-bold uppercase mb-1'>Preferred Gender</label>
										<select
											value={user.preferences?.preferredGender || "Men"}
											onChange={(e) => updatePreferences({ preferredGender: e.target.value })}
											className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
										>
											<option value='Men'>Men</option>
											<option value='Women'>Women</option>
											<option value='Unisex'>Unisex</option>
										</select>
									</div>
									<div>
										<label className='block font-bold uppercase mb-1'>Footwear Size</label>
										<select
											value={user.preferences?.shoeSize || "UK 9"}
											onChange={(e) => updatePreferences({ shoeSize: e.target.value })}
											className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
										>
											{["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11", "UK 12"].map((s) => (
												<option key={s} value={s}>{s}</option>
											))}
										</select>
									</div>
									<div>
										<label className='block font-bold uppercase mb-1'>Apparel Size</label>
										<select
											value={user.preferences?.apparelSize || "L"}
											onChange={(e) => updatePreferences({ apparelSize: e.target.value })}
											className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
										>
											{["XS", "S", "M", "L", "XL", "XXL"].map((s) => (
												<option key={s} value={s}>{s}</option>
											))}
										</select>
									</div>
									<div>
										<label className='block font-bold uppercase mb-1'>Preferred Country & Currency</label>
										<select
											value={user.preferences?.currencyCountry || country}
											onChange={(e) => {
												updatePreferences({ currencyCountry: e.target.value });
												setCountry(e.target.value);
											}}
											className='w-full px-3 py-2 border border-[#E5E7EB] rounded'
										>
											{Object.values(COUNTRIES).map((c) => (
												<option key={c.code} value={c.code}>
													{c.name} ({c.symbol} {c.currency})
												</option>
											))}
										</select>
									</div>
								</div>
							</div>
						)}

						{/* NOTIFICATION PREFERENCES */}
						{activeTab === "notifications" && (
							<div className='space-y-4'>
								<h2 className='font-display text-2xl font-extrabold uppercase'>Notification Preferences</h2>
								<div className='divide-y divide-[#E5E7EB]'>
									{[
										{ key: "orderUpdates", label: "Order & Dispatch Status Updates" },
										{ key: "priceDrops", label: "Wishlist Price-Drop Alerts" },
										{ key: "backInStock", label: "Back-in-Stock Variant Alerts" },
										{ key: "smsAlerts", label: "SMS Courier Notifications" },
										{ key: "marketingEmails", label: "Limited Drops & Seasonal Campaigns" },
									].map((item) => (
										<label key={item.key} className='flex items-center justify-between py-3 text-sm cursor-pointer'>
											<span>{item.label}</span>
											<input
												type='checkbox'
												checked={Boolean(user.notifications?.[item.key])}
												onChange={(e) => updateNotificationPrefs({ [item.key]: e.target.checked })}
												className='w-4 h-4 accent-[#0D1012]'
											/>
										</label>
									))}
								</div>
							</div>
						)}

						{/* PRIVACY, DATA EXPORT & ACCOUNT DELETION */}
						{activeTab === "privacy" && (
							<div className='space-y-6'>
								<h2 className='font-display text-2xl font-extrabold uppercase'>Privacy Settings & Data Controls</h2>
								<div className='divide-y divide-[#E5E7EB]'>
									{[
										{ key: "personalizedCollections", label: "Personalized Product Recommendations" },
										{ key: "analyticsTracking", label: "Performance & Experience Analytics" },
										{ key: "abTestingParticipation", label: "A/B Feature & Layout Experiments" },
										{ key: "publicWishlist", label: "Allow Public Wishlist Links" },
									].map((item) => (
										<label key={item.key} className='flex items-center justify-between py-3 text-sm cursor-pointer'>
											<span>{item.label}</span>
											<input
												type='checkbox'
												checked={Boolean(user.privacy?.[item.key])}
												onChange={(e) => updatePrivacySettings({ [item.key]: e.target.checked })}
												className='w-4 h-4 accent-[#0D1012]'
											/>
										</label>
									))}
								</div>

								<div className='pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4'>
									<div>
										<h3 className='text-sm font-bold'>Export Personal Data</h3>
										<p className='text-xs text-[#767A7F]'>Download your profile, orders, addresses, and cart as JSON.</p>
									</div>
									<button
										type='button'
										onClick={exportUserData}
										className='inline-flex items-center gap-2 px-4 py-2 border border-[#0D1012] rounded text-xs font-bold uppercase tracking-wider hover:bg-[#0D1012] hover:text-white transition-colors'
									>
										<Download className='w-4 h-4' /> Export JSON
									</button>
								</div>

								<div className='p-4 border border-[#BF2E35]/40 bg-[#BF2E35]/5 rounded-lg space-y-3'>
									<h3 className='text-sm font-bold text-[#BF2E35] uppercase'>Delete Account</h3>
									<p className='text-xs text-[#767A7F]'>
										Permanently remove your account, saved addresses, and loyalty balance. Type <strong>DELETE</strong> to confirm.
									</p>
									<div className='flex gap-2'>
										<input
											type='text'
											value={deleteConfirm}
											onChange={(e) => setDeleteConfirm(e.target.value)}
											placeholder='Type DELETE'
											className='px-3 py-2 text-xs border border-[#BF2E35]/40 rounded bg-white'
										/>
										<button
											type='button'
											disabled={deleteConfirm !== "DELETE"}
											onClick={async () => {
												await deleteAccount();
											}}
											className='inline-flex items-center gap-1.5 px-4 py-2 bg-[#BF2E35] disabled:opacity-40 text-white text-xs font-bold uppercase rounded'
										>
											<Trash2 className='w-3.5 h-3.5' /> Delete Account
										</button>
									</div>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default AccountPage;
