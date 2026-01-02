// slices/tableSlice.js
import { createSlice } from "@reduxjs/toolkit";

const tableSlice = createSlice({
	name: "table",
	initialState: {
		tableNumber: null,
	},
	reducers: {
		setTableNumber: (state, action) => {
			state.tableNumber = action.payload;
		},
		clearTableNumber: (state) => {
			state.tableNumber = null;
		},
	},
});

export const { setTableNumber, clearTableNumber } = tableSlice.actions;
export default tableSlice.reducer;
