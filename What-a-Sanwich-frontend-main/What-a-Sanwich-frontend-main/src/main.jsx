import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AuthProvider } from "./context/AuthContext.jsx";
import store from "./store/store.js";
import { Provider } from "react-redux";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { OrderProvider } from "./context/OrderContext";
import { LoaderProvider } from "./context/LoaderContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<AuthProvider>
			<Provider store={store}>
				<BrowserRouter>
					<OrderProvider>
						<LoaderProvider>
							<ThemeProvider>
								<App />
							</ThemeProvider>
						</LoaderProvider>
					</OrderProvider>
				</BrowserRouter>
			</Provider>
		</AuthProvider>
	</StrictMode>
);
