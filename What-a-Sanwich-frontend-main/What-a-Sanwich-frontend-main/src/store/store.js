import { configureStore } from "@reduxjs/toolkit";
import cartSlice from "../slices/cartSlice";
import tableSlice from "../slices/tableSlice";
const loadCart = () => {
	try {
		const data = localStorage.getItem("cart");
		return data ? JSON.parse(data) : undefined;
	} catch (e) {
		console.error("Error loading cart", e);
		return undefined;
	}
};
export default configureStore({
	reducer: { cart: cartSlice, table: tableSlice },
	preloadedState: {
		cart: loadCart() || { items: [], totalQuantity: 0, totalAmount: 0 },
	},
});
