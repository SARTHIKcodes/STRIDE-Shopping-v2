/** @type {import('tailwindcss').Config} */
export default {
	darkMode: "class",
	content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
	theme: {
		extend: {
			fontFamily: {
				display: ['"Plaak"', '"Barlow Condensed"', '"Arial Narrow"', "sans-serif"],
				sans: ['"SN Skandia"', '"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
			},
			colors: {
				brand: {
					white: "#FFFFFF",
					surface: "#F7F8FA",
					border: "#E5E7EB",
					charcoal: "#0D1012",
					black: "#000000",
					muted: "#767A7F",
					blue: "#007DB5",
					red: "#BF2E35",
				},
			},
		},
	},
	plugins: [],
};
