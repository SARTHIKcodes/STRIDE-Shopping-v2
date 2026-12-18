import { useEffect, useRef, useState } from "react";

const LazySection = ({ children, minHeight = "240px", className = "" }) => {
	const ref = useRef(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (typeof IntersectionObserver === "undefined") {
			setVisible(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					setVisible(true);
					observer.disconnect();
				}
			},
			{ rootMargin: "220px 0px" }
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return (
		<div ref={ref} className={className} style={{ minHeight: visible ? "auto" : minHeight }}>
			{visible ? (
				children
			) : (
				<div className='w-full h-48 rounded-lg bg-[#F7F8FA] animate-pulse border border-[#E5E7EB]' aria-hidden='true' />
			)}
		</div>
	);
};

export default LazySection;
