import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api.jsx";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";

/* ======================================================
   ORDER CONTEXT
====================================================== */

export const OrderContext = createContext();

/* ------------------------------------------------------
   SOCKET (CREATE ONCE, NO AUTO CONNECT)
------------------------------------------------------ */
const socket = io(import.meta.env.VITE_SOCKET_URL, {
	withCredentials: true,
	autoConnect: false,
});

/* ------------------------------------------------------
   PROVIDER
------------------------------------------------------ */
export const OrderProvider = ({ children }) => {
	const [activeOrder, setActiveOrder] = useState(
		JSON.parse(localStorage.getItem("activeOrder")) || null
	);

	const { isAuthenticated, loading } = useAuth();

	/* --------------------------------------------------
	   FETCH ACTIVE ORDER (ON LOGIN)
	-------------------------------------------------- */
	const fetchOrder = async () => {
		try {
			const { data } = await api.get("/users/my-order");
			if (data?.order) {
				setActiveOrder(data.order);
				localStorage.setItem("activeOrder", JSON.stringify(data.order));
			}
		} catch {
			// No active order or not logged in → silent
		}
	};

	/* --------------------------------------------------
	   LOAD ORDER WHEN USER LOGS IN
	-------------------------------------------------- */
	useEffect(() => {
		if (loading || !isAuthenticated) return;
		fetchOrder();
	}, [isAuthenticated, loading]);

	/* --------------------------------------------------
	   SOCKET LIFECYCLE (AUTH-DRIVEN)
	-------------------------------------------------- */
	useEffect(() => {
		if (loading) return;

		// LOGGED OUT → DISCONNECT SOCKET
		if (!isAuthenticated) {
			if (socket.connected) socket.disconnect();
			return;
		}

		// LOGGED IN → CONNECT SOCKET
		if (!socket.connected) socket.connect();

		socket.on("connect", () => {
			console.log("🔌 User socket connected:", socket.id);
		});

		socket.on("order_updated", (updatedOrder) => {
			if (!updatedOrder) return;

			if (["completed", "cancelled"].includes(updatedOrder.status)) {
				setActiveOrder(null);
				localStorage.removeItem("activeOrder");
			} else {
				setActiveOrder(updatedOrder);
				localStorage.setItem("activeOrder", JSON.stringify(updatedOrder));
			}
		});

		return () => {
			socket.off("order_updated");
			socket.disconnect();
		};
	}, [isAuthenticated, loading]);

	/* --------------------------------------------------
	   CONTEXT VALUE
	-------------------------------------------------- */
	return (
		<OrderContext.Provider value={{ activeOrder, setActiveOrder }}>
			{children}
		</OrderContext.Provider>
	);
};

/* ------------------------------------------------------
   HOOK
------------------------------------------------------ */
export const useOrder = () => useContext(OrderContext);
