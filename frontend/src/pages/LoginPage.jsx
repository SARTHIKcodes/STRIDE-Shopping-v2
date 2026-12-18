import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, Mail, Lock, ArrowRight, Loader, Shield } from "lucide-react";
import { useUserStore } from "../stores/useUserStore";

const LoginPage = () => {
	const [mode, setMode] = useState("customer"); // "customer" | "admin"
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const { login, loading } = useUserStore();
	const navigate = useNavigate();
	const isAdminMode = mode === "admin";

	const handleSubmit = async (e) => {
		e.preventDefault();
		const status = await login(email, password, { requireAdmin: isAdminMode });
		if (status === "OK") {
			const currentUser = useUserStore.getState().user;
			navigate(isAdminMode || currentUser?.role === "admin" ? "/secret-dashboard" : "/account");
		}
	};

	return (
		<div className='min-h-[80vh] bg-[#F7F8FA] dark:bg-[#0B1120] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors'>
			<div className='sm:mx-auto sm:w-full sm:max-w-md text-center'>
				<p className='text-xs font-bold uppercase tracking-[0.16em] text-[#007DB5]'>
					{isAdminMode ? "STRIDE Admin Studio" : "STRIDE Member Access"}
				</p>
				<h1 className='font-display text-4xl font-extrabold uppercase text-[#0D1012] dark:text-[#F3F4F6] mt-1'>
					{isAdminMode ? "Admin Sign In" : "Sign In"}
				</h1>
			</div>

			<div className='mt-8 sm:mx-auto sm:w-full sm:max-w-md'>
				<div className='bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#334155] py-8 px-6 shadow-sm rounded-lg space-y-6 transition-colors'>
					{/* Account Type Toggle: Customer vs Admin */}
					<div
						className='grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F7F8FA] dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#334155]'
						role='tablist'
						aria-label='Sign in account type'
					>
						<button
							type='button'
							role='tab'
							aria-selected={!isAdminMode}
							onClick={() => setMode("customer")}
							className={`py-2 px-3 rounded-md text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors ${
								!isAdminMode
									? "bg-[#0D1012] dark:bg-[#007DB5] text-white shadow-sm"
									: "text-[#767A7F] dark:text-[#9CA3AF] hover:text-[#0D1012] dark:hover:text-white"
							}`}
						>
							<LogIn className='h-3.5 w-3.5' />
							Customer
						</button>
						<button
							type='button'
							role='tab'
							aria-selected={isAdminMode}
							onClick={() => setMode("admin")}
							className={`py-2 px-3 rounded-md text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors ${
								isAdminMode
									? "bg-[#0D1012] dark:bg-[#007DB5] text-white shadow-sm"
									: "text-[#767A7F] dark:text-[#9CA3AF] hover:text-[#0D1012] dark:hover:text-white"
							}`}
						>
							<Shield className='h-3.5 w-3.5' />
							Admin Login
						</button>
					</div>

					{isAdminMode && (
						<p className='text-xs text-[#767A7F] dark:text-[#9CA3AF] bg-[#F7F8FA] dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#334155] rounded px-3 py-2'>
							Authorized administrators only. Sign in with your configured admin email and password.
						</p>
					)}

					<form onSubmit={handleSubmit} className='space-y-4'>
						<div>
							<label
								htmlFor='email'
								className='block text-xs font-bold uppercase tracking-wider text-[#0D1012] dark:text-[#F3F4F6] mb-1'
							>
								{isAdminMode ? "Admin Email Address" : "Email Address"}
							</label>
							<div className='relative'>
								<Mail className='h-4 w-4 text-[#767A7F] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2' />
								<input
									id='email'
									type='email'
									autoComplete='email'
									required
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									placeholder={isAdminMode ? "admin@stride.local" : "you@example.com"}
									className='w-full pl-9 pr-3 py-2.5 text-sm bg-[#F7F8FA] dark:bg-[#1F2937] text-[#0D1012] dark:text-[#F3F4F6] placeholder-[#767A7F] dark:placeholder-[#9CA3AF] border border-[#E5E7EB] dark:border-[#334155] rounded focus:bg-white dark:focus:bg-[#0F172A] focus:border-[#0D1012] dark:focus:border-[#007DB5] focus:outline-none transition-colors'
								/>
							</div>
						</div>

						<div>
							<label
								htmlFor='password'
								className='block text-xs font-bold uppercase tracking-wider text-[#0D1012] dark:text-[#F3F4F6] mb-1'
							>
								Password
							</label>
							<div className='relative'>
								<Lock className='h-4 w-4 text-[#767A7F] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2' />
								<input
									id='password'
									type='password'
									autoComplete='current-password'
									required
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									placeholder='••••••••••••'
									className='w-full pl-9 pr-3 py-2.5 text-sm bg-[#F7F8FA] dark:bg-[#1F2937] text-[#0D1012] dark:text-[#F3F4F6] placeholder-[#767A7F] dark:placeholder-[#9CA3AF] border border-[#E5E7EB] dark:border-[#334155] rounded focus:bg-white dark:focus:bg-[#0F172A] focus:border-[#0D1012] dark:focus:border-[#007DB5] focus:outline-none transition-colors'
								/>
							</div>
						</div>

						<button
							type='submit'
							disabled={loading}
							className='w-full py-3 bg-[#0D1012] dark:bg-[#007DB5] hover:bg-[#007DB5] dark:hover:bg-[#0284C7] text-white text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-50'
						>
							{loading ? (
								<Loader className='h-4 w-4 animate-spin' />
							) : isAdminMode ? (
								<Shield className='h-4 w-4' />
							) : (
								<LogIn className='h-4 w-4' />
							)}
							{isAdminMode ? "Sign In as Admin" : "Sign In"}
						</button>
					</form>

					{!isAdminMode && (
						<p className='text-center text-xs text-[#767A7F] dark:text-[#9CA3AF]'>
							New to STRIDE?{" "}
							<Link to='/signup' className='font-bold text-[#007DB5] hover:underline inline-flex items-center gap-1'>
								Create an account <ArrowRight className='h-3.5 w-3.5' />
							</Link>
						</p>
					)}
				</div>
			</div>
		</div>
	);
};

export default LoginPage;
