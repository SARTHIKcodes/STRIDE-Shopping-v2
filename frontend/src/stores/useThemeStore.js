import { create } from "zustand";

const getInitialTheme = () => {
	if (typeof window === "undefined") return "light";

	const savedTheme = window.localStorage.getItem("stride-theme");
	if (savedTheme === "dark" || savedTheme === "light") return savedTheme;

	return "light";
};

const applyDocumentTheme = (theme) => {
	document.documentElement.classList.toggle("dark", theme === "dark");
	document.documentElement.dataset.theme = theme;

	const themeColor = document.querySelector('meta[name="theme-color"]');
	themeColor?.setAttribute("content", theme === "dark" ? "#0b1120" : "#ffffff");
};

export const useThemeStore = create((set, get) => ({
	theme: getInitialTheme(),

	initializeTheme: () => {
		const theme = get().theme;
		applyDocumentTheme(theme);
	},

	setTheme: (theme) => {
		const nextTheme = theme === "dark" ? "dark" : "light";
		window.localStorage.setItem("stride-theme", nextTheme);
		applyDocumentTheme(nextTheme);
		set({ theme: nextTheme });
	},

	toggleTheme: () => {
		get().setTheme(get().theme === "dark" ? "light" : "dark");
	},
}));
