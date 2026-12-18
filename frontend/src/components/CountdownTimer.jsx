import { useEffect, useState } from "react";

function computeRemaining(targetIso) {
	const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
	const days = Math.floor(diff / (1000 * 60 * 60 * 24));
	const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
	const minutes = Math.floor((diff / (1000 * 60)) % 60);
	const seconds = Math.floor((diff / 1000) % 60);
	return { days, hours, minutes, seconds, expired: diff === 0 };
}

const pad = (n) => String(n).padStart(2, "0");

const CountdownTimer = ({ targetIso, compact = false, label = "Ends in" }) => {
	const [time, setTime] = useState(() => computeRemaining(targetIso));

	useEffect(() => {
		setTime(computeRemaining(targetIso));
		const id = setInterval(() => {
			setTime(computeRemaining(targetIso));
		}, 1000);
		return () => clearInterval(id);
	}, [targetIso]);

	if (time.expired) {
		return (
			<span className='inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wider bg-[#BF2E35] text-white'>
				Campaign Ended
			</span>
		);
	}

	if (compact) {
		return (
			<span
				className='inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-white bg-[#0D1012]/80 px-2.5 py-1 border border-white/20'
				aria-label={`${label} ${time.days} days ${time.hours} hours ${time.minutes} minutes ${time.seconds} seconds`}
			>
				<span className='text-[#767A7F] uppercase'>{label}</span>
				<span>
					{pad(time.days)}d:{pad(time.hours)}h:{pad(time.minutes)}m:{pad(time.seconds)}s
				</span>
			</span>
		);
	}

	return (
		<div
			className='inline-flex items-center gap-2'
			aria-label={`${label} ${time.days} days ${time.hours} hours ${time.minutes} minutes ${time.seconds} seconds`}
		>
			<span className='text-[11px] uppercase tracking-[0.14em] text-white/70 font-semibold mr-1'>{label}</span>
			{[
				{ val: time.days, unit: "D" },
				{ val: time.hours, unit: "H" },
				{ val: time.minutes, unit: "M" },
				{ val: time.seconds, unit: "S" },
			].map((cell) => (
				<div
					key={cell.unit}
					className='flex items-baseline gap-0.5 bg-[#0D1012]/90 border border-white/20 px-2 py-1 text-white'
				>
					<span className='font-display text-lg font-bold leading-none tabular-nums'>{pad(cell.val)}</span>
					<span className='text-[10px] text-[#767A7F] font-semibold'>{cell.unit}</span>
				</div>
			))}
		</div>
	);
};

export default CountdownTimer;
