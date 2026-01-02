import api from "../api/api.jsx";

const handleAddMenu = async (formData) => {
	return api.post("/admin/addMenu", formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
};

const handleUpdateMenu = async (formData) => {
	return api.post("/admin/updateMenu", formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
};

const handleDeleteMenu = async (uniCode) => {
	return api.post("/admin/deleteMenu", { uniCode });
};

const handleShowMenu = async (category, subCategory) => {
	return api.get("/users/showMenu", { params: { category, subCategory } });
};

const handleShowOneMenu = async (_id) => {
	return api.post("/admin/showOneMenu", { _id });
};

const handleSearchMenu = async (query) => {
	return api.get("/users/searchMenu", { params: { query } });
};

const handleToggleAvailability = async (uniCode, isAvailable) => {
	return api.post("/admin/toggleAvailability", { uniCode, isAvailable });
};

export {
	handleAddMenu,
	handleUpdateMenu,
	handleDeleteMenu,
	handleShowMenu,
	handleSearchMenu,
	handleShowOneMenu,
	handleToggleAvailability,
};
