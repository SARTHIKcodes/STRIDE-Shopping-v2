import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Mail, Lock, User, Phone, ArrowRight, Loader } from "lucide-react";
import { useUserStore } from "../stores/useUserStore";

const SignUpPage = () => {
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		phone: "",
		password: "",
		confirmPassword: "",
	});

	const { signup, loading } = useUserStore();
	const navigate = useNavigate();

	const handleSubmit = async (e) => {
		e.preventDefault();
		const ok = await signup(formData);
		if (ok) navigate("/account");
	};

	const inputClass =
		"w-full pl-9 pr-3 py-2.5 text-sm bg-[#F7F8FA] dark:bg-[#1F2937] text-[#0D1012] dark:text-[#F3F4F6] placeholder-[#767A7F] dark:placeholder-[#9CA3AF] border border-[#E5E7EB] dark:border-[#334155] rounded focus:bg-white dark:focus:bg-[#0F172A] focus:border-[#0D1012] dark:focus:border-[#007DB5] focus:outline-none transition-colors";
	const labelClass =
		"block text-xs font-bold uppercase tracking-wider text-[#0D1012] dark:text-[#F3F4F6] mb-1";

	return (
		<div className='min-h-[80vh] bg-[#F7F8FA] dark:bg-[#0B1120] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors'>
			<div className='sm:mx-auto sm:w-full sm:max-w-md text-center'>
				<p className='text-xs font-bold uppercase tracking-[0.16em] text-[#007DB5]'>Join STRIDE Club</p>
				<h1 className='font-display text-4xl font-extrabold uppercase text-[#0D1012] dark:text-[#F3F4F6] mt-1'>
					Create Account
				</h1>
			</div>

			<div className='mt-8 sm:mx-auto sm:w-full sm:max-w-md'>
				<div className='bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#334155] py-8 px-6 shadow-sm rounded-lg space-y-6 transition-colors'>
					<form onSubmit={handleSubmit} className='space-y-4'>
						<div>
							<label htmlFor='name' className={labelClass}>
								Full Name
							</label>
							<div className='relative'>
								<User className='h-4 w-4 text-[#767A7F] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2' />
								<input
									id='name'
									type='text'
									autoComplete='name'
									required
									value={formData.name}
									onChange={(e) => setFormData({ ...formData, name: e.target.value })}
									placeholder='Aarav Sharma'
									className={inputClass}
								/>
							</div>
						</div>

						<div>
							<label htmlFor='email' className={labelClass}>
								Email Address
							</label>
							<div className='relative'>
								<Mail className='h-4 w-4 text-[#767A7F] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2' />
								<input
									id='email'
									type='email'
									autoComplete='email'
									required
									value={formData.email}
									onChange={(e) => setFormData({ ...formData, email: e.target.value })}
									placeholder='you@example.com'
									className={inputClass}
								/>
							</div>
						</div>

						<div>
							<label htmlFor='phone' className={labelClass}>
								Phone Number (Optional)
							</label>
							<div className='relative'>
								<Phone className='h-4 w-4 text-[#767A7F] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2' />
								<input
									id='phone'
									type='tel'
									autoComplete='tel'
									value={formData.phone}
									onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
									placeholder='+91 98765 43210'
									className={inputClass}
								/>
							</div>
						</div>

						<div>
							<label htmlFor='password' className={labelClass}>
								Password
							</label>
							<div className='relative'>
								<Lock className='h-4 w-4 text-[#767A7F] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2' />
								<input
									id='password'
									type='password'
									autoComplete='new-password'
									minLength={12}
									required
									value={formData.password}
									onChange={(e) => setFormData({ ...formData, password: e.target.value })}
									placeholder='Minimum 12 characters'
									className={inputClass}
								/>
							</div>
							<p className='text-[11px] text-[#767A7F] dark:text-[#9CA3AF] mt-1'>
								Use at least 12 characters.
							</p>
						</div>

						<div>
							<label htmlFor='confirmPassword' className={labelClass}>
								Confirm Password
							</label>
							<div className='relative'>
								<Lock className='h-4 w-4 text-[#767A7F] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2' />
								<input
									id='confirmPassword'
									type='password'
									autoComplete='new-password'
									minLength={12}
									required
									value={formData.confirmPassword}
									onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
									placeholder='Re-enter password'
									className={inputClass}
								/>
							</div>
						</div>

						<button
							type='submit'
							disabled={loading}
							className='w-full py-3 bg-[#0D1012] dark:bg-[#007DB5] hover:bg-[#007DB5] dark:hover:bg-[#0284C7] text-white text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-50'
						>
							{loading ? <Loader className='h-4 w-4 animate-spin' /> : <UserPlus className='h-4 w-4' />}
							Create Account
						</button>
					</form>

					<p className='text-center text-xs text-[#767A7F] dark:text-[#9CA3AF]'>
						Already a member?{" "}
						<Link to='/login' className='font-bold text-[#007DB5] hover:underline inline-flex items-center gap-1'>
							Login here <ArrowRight className='h-3.5 w-3.5' />
						</Link>
					</p>
				</div>
			</div>
		</div>
	);
};

export default SignUpPage;
