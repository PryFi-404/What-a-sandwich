import { createSlice } from "@reduxjs/toolkit";

export const cartSlice = createSlice({
	name: "Cart",
	initialState: {
		items: [],
		totalQuantity: 0,
		totalAmount: 0,
	},
	reducers: {
		add: (state, action) => {
			const { uniCode, name, image, size, priceAtPurchase, quantity } =
				action.payload;

			const uniqueKey = `${uniCode}-${size}`;

			const existingItem = state.items.find((item) => item.key === uniqueKey);

			if (existingItem) {
				existingItem.quantity += quantity;
			} else {
				state.items.push({
					key: uniqueKey,
					uniCode,
					name,
					image,
					size,
					priceAtPurchase,
					quantity,
				});
			}
		},

		increment: (state, action) => {
			const { uniCode, size } = action.payload;
			const uniqueKey = `${uniCode}-${size}`;

			const existingItem = state.items.find((item) => item.key === uniqueKey);

			if (!existingItem) return;

			existingItem.quantity += 1;
		},

		decrement: (state, action) => {
			const { uniCode, size } = action.payload;
			const uniqueKey = `${uniCode}-${size}`;

			const existingItem = state.items.find((item) => item.key === uniqueKey);

			if (!existingItem) return;

			if (existingItem.quantity === 1) {
				// ✅ REMOVE ITEM INSTEAD OF GOING TO 0
				state.items = state.items.filter((item) => item.key !== uniqueKey);
			} else {
				existingItem.quantity -= 1;
			}
		},

		remove: (state, action) => {
			const { uniCode, size } = action.payload;
			const uniqueKey = `${uniCode}-${size}`;

			state.items = state.items.filter((item) => item.key !== uniqueKey);
		},

		clearCart: (state) => {
			// ✅ THIS WAS YOUR BIGGEST BUG
			state.items = [];
			state.totalAmount = 0;
			state.totalQuantity = 0;
		},

		calculateTotals: (state) => {
			state.totalAmount = state.items.reduce(
				(sum, item) => sum + item.priceAtPurchase * item.quantity,
				0
			);

			state.totalQuantity = state.items.reduce(
				(sum, item) => sum + item.quantity,
				0
			);
		},
	},
});

export const { increment, decrement, add, remove, clearCart, calculateTotals } =
	cartSlice.actions;

export default cartSlice.reducer;
