import { createContext, useContext, useState } from "react";

const LoaderContext = createContext();

export const LoaderProvider = ({ children }) => {
	const [loader, setLoader] = useState(null);

	const startLoading = (type) => setLoader(type);
	const stopLoading = () => setLoader(null);

	return (
		<LoaderContext.Provider value={{ loader, startLoading, stopLoading }}>
			{children}
		</LoaderContext.Provider>
	);
};

export const useLoader = () => useContext(LoaderContext);
