import api from "../api/api.jsx";

const handleTodayStats = async () => {
	try {
		let res = await api.post("/admin/todayStats");
		return res;
	} catch (error) {
		console.log(error);
	}
};
const handleMonthlyStats = async () => {
	try {
		let res = await api.post("/admin/monthlyStats");
		return res;
	} catch (error) {
		console.log(error);
	}
};
const handleYearlyStats = async () => {
	try {
		let res = await api.post("/admin/yearlyStats");
		return res;
	} catch (error) {
		console.log(error);
	}
};
const handleRangeStats = async ({ from, to }) => {
	try {
		let res = await api.post("/admin/rangeStats", { from, to });
		return res;
	} catch (error) {
		console.log(error);
	}
};
const handleDailyItemStats = async () => {
	try {
		const res = await api.post("/admin/dailyItemStats");
		return res;
	} catch (error) {
		console.error("Error fetching daily item stats:", error);
		throw error;
	}
};

export {
	handleDailyItemStats,
	handleTodayStats,
	handleMonthlyStats,
	handleYearlyStats,
	handleRangeStats,
};
