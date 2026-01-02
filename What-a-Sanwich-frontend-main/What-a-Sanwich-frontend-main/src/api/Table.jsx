import api from "../api/api.jsx";

const handleaddtable = async () => {
	try {
		let request = await api.post("/admin/addTable");
		return request.data;
	} catch (error) {
		console.log(error);
	}
};
const handleremovetable = async (tableNumber) => {
	try {
		let request = await api.post("/admin/removeTable", { tableNumber });
		return request.data;
	} catch (error) {
		console.log(error);
	}
};
const handleFetchOneTable = async (tableNumber) => {
	try {
		let request = await api.post("/admin/fetchOneTable", { tableNumber });
		return request.data;
	} catch (error) {
		console.log(error);
	}
};
const handlealisttable = async () => {
	try {
		let request = await api.post("/admin/listTables");
		return request.data;
	} catch (error) {
		console.log(error);
	}
};
const handleenabletable = async (tableNumber) => {
	try {
		let request = await api.post("/admin/enableTable", { tableNumber });
		return request.data;
	} catch (error) {
		console.log(error);
	}
};
const handledisabletable = async (tableNumber) => {
	try {
		let request = await api.post("/admin/disableTable", { tableNumber });
		return request.data;
	} catch (error) {
		console.log(error);
	}
};

export {
	handleaddtable,
	handlealisttable,
	handledisabletable,
	handleenabletable,
	handleremovetable,
	handleFetchOneTable,
};
