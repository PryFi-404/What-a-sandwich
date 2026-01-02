import React, {
	createContext,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
	// initialize from localStorage (fallback to false)
	const [darkMode, setDarkMode] = useState(() => {
		try {
			const v = localStorage.getItem("darkMode");
			return v ? JSON.parse(v) : false;
		} catch (e) {
			return false;
		}
	});

	useEffect(() => {
		try {
			localStorage.setItem("darkMode", JSON.stringify(darkMode));
		} catch (e) {
			// ignore
		}
	}, [darkMode]);

	const toggleDarkMode = () => setDarkMode((s) => !s);
	const theme = useMemo(() => {
		if (darkMode) {
			return {
				darkMode: true,
				bg: "linear-gradient(135deg, #2C1810 0%, #3D2415 50%, #1a0f08 100%)",
				primary: "#A0826D",
				secondary: "#8B7355",
				accent: "#C9B99B",
				text: "#F5E6D3",
				cardBg: "rgba(60, 45, 35, 0.95)",
				categoryBg: "rgba(160, 130, 109, 0.15)",
				categoryActiveBg: "linear-gradient(135deg, #A0826D 0%, #8B7355 100%)",
			};
		} else {
			return {
				darkMode: false,
				bg: "linear-gradient(135deg, #F5E6D3 0%, #E8D5C4 50%, #C9B99B 100%)",
				primary: "#8B7355",
				secondary: "#A0826D",
				accent: "#6B5444",
				text: "#3E2723",
				cardBg: "rgba(255, 255, 255, 0.98)",
				categoryBg: "rgba(139, 115, 85, 0.1)",
				categoryActiveBg: "linear-gradient(135deg, #8B7355 0%, #A0826D 100%)",
			};
		}
	}, [darkMode]);

	return (
		<ThemeContext.Provider value={{ darkMode, toggleDarkMode, theme }}>
			{children}
		</ThemeContext.Provider>
	);
}

export function useThemeContext() {
	const ctx = useContext(ThemeContext);
	if (!ctx) {
		throw new Error("useThemeContext must be used within a ThemeProvider");
	}
	return ctx;
}
