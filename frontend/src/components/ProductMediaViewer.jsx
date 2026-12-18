import { useEffect, useRef, useState } from "react";
import { ZoomIn, RotateCw, Play, Box, X, Camera } from "lucide-react";
import LazyImage from "./LazyImage";

const ANGLE_LABELS = ["Front", "Side Profile", "Back", "Detail"];

const ProductMediaViewer = ({ product, activeColorObj }) => {
	const images = activeColorObj?.angles?.length
		? activeColorObj.angles
		: [activeColorObj?.image || product.image || "/shoes.jpg"];

	const [mode, setMode] = useState("gallery"); // "gallery" | "360" | "video"
	const [activeIdx, setActiveIdx] = useState(0);
	const [zoomEnabled, setZoomEnabled] = useState(false);
	const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

	// 360 degree state
	const [angleDeg, setAngleDeg] = useState(0);
	const dragStartX = useRef(null);

	// AR Preview Modal
	const [arOpen, setArOpen] = useState(false);
	const [arScale, setArScale] = useState(1);
	const [arRotate, setArRotate] = useState(-8);
	const [cameraActive, setCameraActive] = useState(false);
	const videoRef = useRef(null);

	useEffect(() => {
		setActiveIdx(0);
	}, [activeColorObj?.name]);

	useEffect(() => {
		let stream;
		if (arOpen && cameraActive && navigator.mediaDevices?.getUserMedia) {
			navigator.mediaDevices
				.getUserMedia({ video: { facingMode: "environment" } })
				.then((s) => {
					stream = s;
					if (videoRef.current) videoRef.current.srcObject = s;
				})
				.catch(() => {
					setCameraActive(false);
				});
		}
		return () => {
			if (stream) stream.getTracks().forEach((t) => t.stop());
		};
	}, [arOpen, cameraActive]);

	const handleMouseMove = (e) => {
		if (!zoomEnabled) return;
		const rect = e.currentTarget.getBoundingClientRect();
		const x = ((e.clientX - rect.left) / rect.width) * 100;
		const y = ((e.clientY - rect.top) / rect.height) * 100;
		setZoomOrigin({ x, y });
	};

	const frameFrom360 = Math.floor(((angleDeg % 360) + 360) % 360 / (360 / images.length));

	return (
		<div className='space-y-4'>
			{/* Mode Tabs */}
			<div className='flex flex-wrap items-center justify-between gap-2'>
				<div className='inline-flex bg-[#F7F8FA] p-1 rounded-lg border border-[#E5E7EB]' role='tablist'>
					<button
						type='button'
						role='tab'
						aria-selected={mode === "gallery"}
						onClick={() => setMode("gallery")}
						className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded ${
							mode === "gallery" ? "bg-[#0D1012] text-white" : "text-[#767A7F] hover:text-[#0D1012]"
						}`}
					>
						Photos & Angles
					</button>
					<button
						type='button'
						role='tab'
						aria-selected={mode === "360"}
						onClick={() => setMode("360")}
						className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded inline-flex items-center gap-1 ${
							mode === "360" ? "bg-[#0D1012] text-white" : "text-[#767A7F] hover:text-[#0D1012]"
						}`}
					>
						<RotateCw className='w-3.5 h-3.5' /> 360° View
					</button>
					<button
						type='button'
						role='tab'
						aria-selected={mode === "video"}
						onClick={() => setMode("video")}
						className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded inline-flex items-center gap-1 ${
							mode === "video" ? "bg-[#0D1012] text-white" : "text-[#767A7F] hover:text-[#0D1012]"
						}`}
					>
						<Play className='w-3.5 h-3.5' /> Product Video
					</button>
				</div>

				<button
					type='button'
					onClick={() => setArOpen(true)}
					className='inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#007DB5] text-[#007DB5] hover:bg-[#007DB5] hover:text-white rounded text-xs font-bold uppercase tracking-wider transition-colors'
				>
					<Box className='w-3.5 h-3.5' /> AR View
				</button>
			</div>

			{/* Main Viewport */}
			{mode === "gallery" && (
				<div
					onMouseMove={handleMouseMove}
					onClick={() => setZoomEnabled((z) => !z)}
					className={`relative aspect-[4/5] rounded-lg overflow-hidden bg-[#F7F8FA] border border-[#E5E7EB] ${
						zoomEnabled ? "cursor-zoom-out" : "cursor-zoom-in"
					}`}
				>
					<div
						className='w-full h-full transition-transform duration-200'
						style={
							zoomEnabled
								? {
										transform: "scale(2)",
										transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
								  }
								: undefined
						}
					>
						<LazyImage
							src={images[activeIdx] || images[0]}
							fallbackSrc='/shoes.jpg'
							alt={`${product.name} - ${ANGLE_LABELS[activeIdx] || "Angle"}`}
							priority
							className='w-full h-full object-cover'
						/>
					</div>

					<button
						type='button'
						onClick={(e) => {
							e.stopPropagation();
							setZoomEnabled((z) => !z);
						}}
						aria-label={zoomEnabled ? "Zoom out" : "Zoom in"}
						className='absolute bottom-3 right-3 px-3 py-1.5 bg-white/95 border border-[#E5E7EB] rounded-full text-xs font-bold text-[#0D1012] inline-flex items-center gap-1.5 shadow'
					>
						<ZoomIn className='w-3.5 h-3.5' />
						{zoomEnabled ? "Reset Zoom" : "Click to Zoom"}
					</button>

					<span className='absolute top-3 left-3 px-2.5 py-1 bg-[#0D1012]/80 text-white text-[11px] font-bold uppercase tracking-wider'>
						{ANGLE_LABELS[activeIdx] || `Angle ${activeIdx + 1}`}
					</span>
				</div>
			)}

			{mode === "360" && (
				<div className='relative aspect-[4/5] rounded-lg overflow-hidden bg-[#0D1012] border border-[#E5E7EB] select-none flex flex-col justify-between p-4'>
					<div className='flex items-center justify-between text-white text-xs z-10'>
						<span className='px-2.5 py-1 bg-white/10 rounded font-bold uppercase tracking-wider'>
							360° Interactive Turntable
						</span>
						<span className='font-mono font-bold'>{Math.round(((angleDeg % 360) + 360) % 360)}°</span>
					</div>

					<div
						className='flex-1 flex items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden my-2'
						onPointerDown={(e) => {
							dragStartX.current = e.clientX;
						}}
						onPointerMove={(e) => {
							if (dragStartX.current !== null) {
								const delta = e.clientX - dragStartX.current;
								dragStartX.current = e.clientX;
								setAngleDeg((d) => d + delta * 1.4);
							}
						}}
						onPointerUp={() => {
							dragStartX.current = null;
						}}
						onPointerLeave={() => {
							dragStartX.current = null;
						}}
					>
						<img
							src={images[frameFrom360] || images[0]}
							alt={`${product.name} 360 view`}
							draggable={false}
							className='max-h-full max-w-full object-contain rounded transition-transform duration-75'
							style={{
								transform: `perspective(900px) rotateY(${Math.sin((angleDeg * Math.PI) / 180) * 18}deg) scale(1.04)`,
							}}
						/>
					</div>

					<div className='z-10 space-y-1.5'>
						<input
							type='range'
							min='0'
							max='360'
							value={Math.round(((angleDeg % 360) + 360) % 360)}
							onChange={(e) => setAngleDeg(Number(e.target.value))}
							aria-label='Rotate 360 degree view'
							className='w-full accent-[#007DB5]'
						/>
						<p className='text-[11px] text-white/70 text-center'>Drag horizontally or scrub slider to inspect 360°</p>
					</div>
				</div>
			)}

			{mode === "video" && (
				<div className='relative aspect-[4/5] rounded-lg overflow-hidden bg-[#0D1012] text-white flex flex-col justify-between p-6'>
					<div className='flex items-center justify-between'>
						<span className='px-2.5 py-1 bg-[#BF2E35] text-[11px] font-bold uppercase tracking-widest'>
							Studio Motion Reel
						</span>
						<span className='text-xs text-white/70'>HD 60fps Showcase</span>
					</div>
					<div className='relative flex-1 my-4 rounded overflow-hidden border border-white/15'>
						<img
							src={images[0]}
							alt={`${product.name} motion showcase`}
							className='w-full h-full object-cover animate-pulse'
						/>
						<div className='absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-4'>
							<div>
								<p className='font-display text-xl font-bold uppercase'>{product.name}</p>
								<p className='text-xs text-white/80'>{product.materials}</p>
							</div>
						</div>
					</div>
					<p className='text-xs text-white/70 text-center'>
						Highlights structural flex, upper breathability, and traction geometry in motion.
					</p>
				</div>
			)}

			{/* Thumbnail Strip */}
			<div className='grid grid-cols-4 gap-2.5'>
				{images.slice(0, 4).map((src, idx) => (
					<button
						key={idx}
						type='button'
						onClick={() => {
							setMode("gallery");
							setActiveIdx(idx);
						}}
						aria-label={`View ${ANGLE_LABELS[idx] || `angle ${idx + 1}`}`}
						className={`relative aspect-square rounded overflow-hidden border-2 transition-all ${
							mode === "gallery" && activeIdx === idx
								? "border-[#0D1012]"
								: "border-[#E5E7EB] opacity-75 hover:opacity-100"
						}`}
					>
						<LazyImage src={src} fallbackSrc='/shoes.jpg' alt='' className='w-full h-full object-cover' />
					</button>
				))}
			</div>

			{/* Optional AR Visualization Modal */}
			{arOpen && (
				<div
					className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75'
					role='dialog'
					aria-modal='true'
					aria-label='AR Product Visualization'
					onClick={() => setArOpen(false)}
				>
					<div
						className='bg-white rounded-lg max-w-2xl w-full overflow-hidden shadow-2xl'
						onClick={(e) => e.stopPropagation()}
					>
						<div className='px-5 py-3.5 bg-[#0D1012] text-white flex items-center justify-between'>
							<div className='flex items-center gap-2'>
								<Box className='w-4 h-4 text-[#007DB5]' />
								<span className='font-display text-lg font-bold uppercase'>AR Space Preview — {product.name}</span>
							</div>
							<button
								type='button'
								onClick={() => setArOpen(false)}
								aria-label='Close AR view'
								className='p-1 hover:bg-white/10 rounded'
							>
								<X className='w-5 h-5' />
							</button>
						</div>

						<div className='relative h-80 sm:h-96 bg-gradient-to-b from-[#E5E7EB] via-[#F7F8FA] to-[#D1D5DB] overflow-hidden flex items-center justify-center'>
							{cameraActive ? (
								<video ref={videoRef} autoPlay playsInline muted className='absolute inset-0 w-full h-full object-cover' />
							) : (
								<div
									className='absolute inset-0 opacity-35'
									style={{
										backgroundImage:
											"linear-gradient(to right, #767A7F 1px, transparent 1px), linear-gradient(to bottom, #767A7F 1px, transparent 1px)",
										backgroundSize: "36px 36px",
									}}
								/>
							)}

							<img
								src={images[0]}
								alt={`${product.name} AR overlay`}
								className='relative z-10 w-56 h-56 object-contain drop-shadow-2xl transition-transform duration-150'
								style={{ transform: `scale(${arScale}) rotate(${arRotate}deg)` }}
							/>
						</div>

						<div className='p-4 bg-white border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4 text-xs'>
							<div className='flex items-center gap-4 flex-1 min-w-[220px]'>
								<label className='flex items-center gap-2'>
									<span className='font-bold'>Scale</span>
									<input
										type='range'
										min='0.6'
										max='1.5'
										step='0.05'
										value={arScale}
										onChange={(e) => setArScale(Number(e.target.value))}
									/>
								</label>
								<label className='flex items-center gap-2'>
									<span className='font-bold'>Tilt</span>
									<input
										type='range'
										min='-35'
										max='35'
										value={arRotate}
										onChange={(e) => setArRotate(Number(e.target.value))}
									/>
								</label>
							</div>
							<button
								type='button'
								onClick={() => setCameraActive((c) => !c)}
								className='inline-flex items-center gap-1.5 px-3 py-2 bg-[#0D1012] text-white font-bold uppercase tracking-wider rounded'
							>
								<Camera className='w-3.5 h-3.5' />
								{cameraActive ? "Use Studio Grid" : "Enable Camera AR"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default ProductMediaViewer;
