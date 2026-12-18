import { useState } from "react";

const LazyImage = ({
	src,
	fallbackSrc = "/shoes.jpg",
	alt,
	className = "",
	priority = false,
	...rest
}) => {
	const [imgSrc, setImgSrc] = useState(src || fallbackSrc);
	const [loaded, setLoaded] = useState(false);

	// Sync when prop src changes (e.g. colorway swatch switch)
	if (src && imgSrc !== src && imgSrc !== fallbackSrc) {
		setImgSrc(src);
	}

	return (
		<div className='relative w-full h-full overflow-hidden bg-[#F7F8FA]'>
			{!loaded && (
				<div
					className='absolute inset-0 animate-pulse bg-gradient-to-r from-[#F0F1F3] via-[#E5E7EB] to-[#F0F1F3]'
					aria-hidden='true'
				/>
			)}
			<img
				src={imgSrc}
				alt={alt}
				loading={priority ? "eager" : "lazy"}
				decoding='async'
				fetchPriority={priority ? "high" : "auto"}
				onLoad={() => setLoaded(true)}
				onError={() => {
					if (imgSrc !== fallbackSrc) {
						setImgSrc(fallbackSrc);
					}
					setLoaded(true);
				}}
				className={`transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
				{...rest}
			/>
		</div>
	);
};

export default LazyImage;
