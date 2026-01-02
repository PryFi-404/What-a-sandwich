import api from "../api/api.jsx";
import React from "react";

const handleDeleteUser = async (userId) => {
	try {
		let res = await api.post("/admin/deleteUser", { userId });

		return res;
	} catch (error) {
		console.log(error);
	}
};
const handleChangerole = async (userId, role) => {
	try {
		let res = await api.post("/admin/chngRole", { userId, role });

		return res;
	} catch (error) {
		console.log(error);
	}
};
const handleShowAll = async () => {
	try {
		let res = await api.post("/admin/showAllUsers");

		return res;
	} catch (error) {
		console.log(error);
	}
};
const handleSearchByEmail = async (email) => {
	try {
		let res = await api.post("/admin/searchByEmail", { email });

		return res;
	} catch (error) {
		console.log(error);
	}
};
const handleUserOrders = async (userId) => {
	return await api.post("/admin/userOrders", { userId });
};

export {
	handleDeleteUser,
	handleSearchByEmail,
	handleShowAll,
	handleUserOrders,
	handleChangerole,
};
