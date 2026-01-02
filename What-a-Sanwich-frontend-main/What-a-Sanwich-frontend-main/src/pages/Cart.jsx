import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	Box,
	Button,
	TextField,
	Typography,
	Container,
	Card,
	CardContent,
	IconButton,
	Grid,
	CircularProgress,
	InputAdornment,
	Divider,
} from "@mui/material";
import {
	Add as AddIcon,
	Remove as RemoveIcon,
	DeleteOutline as DeleteIcon,
	TableRestaurant as TableIcon,
	ShoppingCartCheckout as CheckoutIcon,
	RemoveShoppingCart as ClearIcon,
} from "@mui/icons-material";
import { useLoader } from "../context/LoaderContext";
import { useThemeContext } from "../context/ThemeContext";

import {
	increment,
	decrement,
	remove,
	clearCart,
	calculateTotals,
} from "../slices/cartSlice";
import { setTableNumber } from "../slices/tableSlice";
import { useNavigate } from "react-router-dom";
import api from "../api/api.jsx";

function Cart() {
	const { darkMode, theme } = useThemeContext();
	const { loader, startLoading, stopLoading } = useLoader();

	const dispatch = useDispatch();
	const navigate = useNavigate();

	/* ---------------- REDUX STATE ---------------- */
	const { items, totalAmount } = useSelector((state) => state.cart);
	const tableFromStore = useSelector((state) => state.table?.tableNumber || "");

	/* ---------------- LOCAL STATE ---------------- */
	const [manualTable, setManualTable] = useState("");
	const [error, setError] = useState("");

	/* ---------------- PLACE ORDER ---------------- */
	const handlePlaceOrder = async () => {
		const finalTableNumber = tableFromStore || manualTable;

		if (!finalTableNumber) {
			setError("Table number is required");
			return;
		}

		startLoading("PLACING_ORDER");

		try {
			const res = await api.post("/users/placeorder", {
				items,
				couponCode: "",
				orderType: "dine-in",
				tableNumber: finalTableNumber,
				deliveryAddress: null,
				paymentMethod: "counter",
			});

			// 🔹 Persist manual table into Redux
			if (!tableFromStore) {
				dispatch(setTableNumber(finalTableNumber));
			}

			dispatch(clearCart());
			dispatch(calculateTotals());

			navigate("/order-status", {
				state: { order: res.data.order },
			});
		} catch (err) {
			console.error("Order failed", err);
			setError(err?.response?.data?.message || "Order failed");
		} finally {
			stopLoading();
		}
	};

	const loaderMessage = (key) => {
		return key === "PLACING_ORDER" ? "Placing your order..." : "Please wait...";
	};

	// Dummy calculations for visual effect
	const gstAmount = Math.round(totalAmount * 0.05); // Assume 5% GST
	const platformFee = 15; // Fixed fee

	return (
		<>
			{/* ---------------- BACKGROUND ANIMATION LAYER ---------------- */}
			<Box
				sx={{
					position: "fixed",
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					background: theme.bg,
					backgroundSize: "400% 400%",
					animation: "gradientShift 20s ease infinite",
					zIndex: -2,
					"@keyframes gradientShift": {
						"0%": { backgroundPosition: "0% 50%" },
						"50%": { backgroundPosition: "100% 50%" },
						"100%": { backgroundPosition: "0% 50%" },
					},
				}}
			/>
			<Box
				sx={{
					position: "fixed",
					inset: 0,
					zIndex: -1,
					pointerEvents: "none",
					overflow: "hidden",
				}}
			>
				{[...Array(15)].map((_, i) => (
					<Box
						key={`floater-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "20px", md: "40px" },
							left: `${Math.random() * 100}%`,
							top: `${Math.random() * 100}%`,
							animation: `float ${10 + Math.random() * 10}s linear infinite`,
							opacity: darkMode ? 0.15 : 0.1,
							"@keyframes float": {
								"0%": { transform: "translateY(0) rotate(0deg)" },
								"100%": { transform: "translateY(-100vh) rotate(360deg)" },
							},
						}}
					>
						{["🍔", "🍕", "🍟", "🌭", "🌮"][i % 5]}
					</Box>
				))}
			</Box>

			{/* ---------------- CUSTOM LOADER OVERLAY ---------------- */}
			{loader && (
				<Box
					sx={{
						position: "fixed",
						inset: 0,
						display: "flex",
						justifyContent: "center",
						alignItems: "center",
						background: darkMode
							? "rgba(28, 16, 8, 0.85)"
							: "rgba(245, 230, 211, 0.85)",
						backdropFilter: "blur(12px)",
						zIndex: 2000,
					}}
				>
					<Box
						sx={{
							bgcolor: theme.cardBg,
							backdropFilter: "blur(10px)",
							p: 4,
							borderRadius: 4,
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							gap: 2,
							border: `2px solid ${theme.primary}`,
							boxShadow: `0 20px 60px ${
								darkMode ? "rgba(255, 107, 53, 0.5)" : "rgba(213, 35, 0, 0.4)"
							}`,
						}}
					>
						<CircularProgress
							size={60}
							sx={{ color: theme.primary }}
							thickness={4}
						/>
						<Typography
							variant="h6"
							sx={{ color: theme.text, fontWeight: 700 }}
						>
							{loaderMessage(loader)}
						</Typography>
					</Box>
				</Box>
			)}

			{/* ---------------- MAIN CONTENT ---------------- */}
			{/* 🔴 REDUCED PADDING TOP to '7' to bring it closer to Navbar */}
			<Box sx={{ minHeight: "100vh", pt: { xs: 7, md: 8 }, pb: 15 }}>
				<Container maxWidth="lg">
					{/* TITLE HEADER */}
					<Box sx={{ mb: 4, textAlign: "center" }}>
						<Typography
							variant="h3"
							sx={{
								fontWeight: 900,
								fontSize: { xs: "2rem", md: "3.5rem" },
								background: darkMode
									? "linear-gradient(135deg, #ff6b35 0%, #f77f00 50%, #4ecdc4 100%)"
									: "linear-gradient(135deg, #d62300 0%, #f5a623 50%, #512314 100%)",
								backgroundClip: "text",
								WebkitBackgroundClip: "text",
								WebkitTextFillColor: "transparent",
								textTransform: "uppercase",
								letterSpacing: { xs: "2px", md: "6px" },
								filter: darkMode
									? "drop-shadow(0 2px 4px rgba(0,0,0,0.3))"
									: "none",
							}}
						>
							MY TRAY
						</Typography>
						<Typography
							sx={{
								color: theme.text,
								fontSize: { xs: "0.9rem", md: "1.1rem" },
								mt: 1,
								fontWeight: 600,
								opacity: 0.8,
							}}
						>
							{items.length === 0
								? "Your tray is currently empty. Time to fill it up!"
								: `You're just one step away from deliciousness.`}
						</Typography>
					</Box>

					{/* ---------------- CART ITEMS OR EMPTY STATE ---------------- */}
					<Grid container spacing={4}>
						{/* LEFT SIDE: ITEMS LIST */}
						<Grid item xs={12} md={8}>
							{items.length === 0 ? (
								<Box
									sx={{
										textAlign: "center",
										py: 8,
										background: theme.cardBg,
										backdropFilter: "blur(10px)",
										borderRadius: 4,
										border: `1px dashed ${theme.primary}`,
										animation: "fadeIn 0.5s ease-out",
									}}
								>
									<Typography
										fontSize="5rem"
										mb={2}
										sx={{ animation: "bounce 2s infinite" }}
									>
										🛒
									</Typography>
									<Typography
										variant="h5"
										fontWeight={700}
										color={theme.text}
										sx={{ mb: 1 }}
									>
										Your Tray is Empty
									</Typography>
									<Typography
										variant="body1"
										color={theme.text}
										sx={{ opacity: 0.7, mb: 3 }}
									>
										Looks like you haven't made your choices yet.
									</Typography>
									<Button
										variant="contained"
										size="large"
										onClick={() => navigate("/menu")}
										sx={{
											background: theme.primary,
											fontWeight: 800,
											px: 4,
											py: 1.5,
											borderRadius: "30px",
											boxShadow: `0 8px 20px ${
												darkMode
													? "rgba(255, 107, 53, 0.3)"
													: "rgba(213, 35, 0, 0.3)"
											}`,
											"&:hover": {
												filter: "brightness(1.1)",
												transform: "translateY(-2px)",
												boxShadow: `0 12px 25px ${
													darkMode
														? "rgba(255, 107, 53, 0.4)"
														: "rgba(213, 35, 0, 0.4)"
												}`,
											},
										}}
									>
										Explore Our Menu
									</Button>
								</Box>
							) : (
								<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
									{items.map((item, index) => (
										<Card
											key={item.key} // Using existing logic key
											sx={{
												display: "flex",
												alignItems: "center",
												p: 2,
												background: theme.cardBg,
												backdropFilter: "blur(10px)",
												borderRadius: 3,
												boxShadow: darkMode
													? "0 4px 20px rgba(0,0,0,0.4)"
													: "0 4px 20px rgba(0,0,0,0.1)",
												border: `1px solid ${
													darkMode
														? "rgba(255,255,255,0.05)"
														: "rgba(0,0,0,0.05)"
												}`,
												transition: "transform 0.2s ease, box-shadow 0.2s ease",
												animation: `fadeInUp 0.5s ease-out ${
													index * 0.1
												}s both`,
												"@keyframes fadeInUp": {
													"0%": { opacity: 0, transform: "translateY(20px)" },
													"100%": { opacity: 1, transform: "translateY(0)" },
												},
												"&:hover": {
													transform: "translateY(-3px)",
													boxShadow: `0 12px 30px ${
														darkMode
															? "rgba(255, 107, 53, 0.15)"
															: "rgba(213, 35, 0, 0.1)"
													}`,
												},
											}}
										>
											{/* IMAGE */}
											<Box
												component="img"
												src={item.image}
												alt={item.name}
												sx={{
													width: { xs: 70, sm: 90 },
													height: { xs: 70, sm: 90 },
													borderRadius: 2.5,
													objectFit: "cover",
													boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
												}}
											/>

											{/* INFO */}
											<Box sx={{ ml: 2.5, flexGrow: 1 }}>
												<Typography
													variant="h6"
													sx={{
														color: theme.text,
														fontWeight: 800,
														fontSize: { xs: "1rem", sm: "1.15rem" },
														lineHeight: 1.2,
														mb: 0.5,
													}}
												>
													{item.name}
												</Typography>
												<Typography
													variant="body2"
													sx={{
														color: theme.primary,
														fontWeight: 700,
														fontSize: "0.9rem",
														textTransform: "uppercase",
														letterSpacing: "0.5px",
													}}
												>
													Size: {item.size}
												</Typography>
											</Box>

											{/* CONTROLS */}
											<Box
												sx={{
													display: "flex",
													flexDirection: "column",
													alignItems: "flex-end",
													gap: 1,
												}}
											>
												<Box
													sx={{
														display: "flex",
														alignItems: "center",
														background: darkMode
															? "rgba(255,255,255,0.08)"
															: "rgba(0,0,0,0.06)",
														borderRadius: "30px",
														p: "4px",
														border: `1px solid ${
															darkMode
																? "rgba(255,255,255,0.1)"
																: "rgba(0,0,0,0.05)"
														}`,
													}}
												>
													<IconButton
														size="small"
														onClick={() => {
															dispatch(
																decrement({
																	uniCode: item.uniCode,
																	size: item.size,
																})
															);
															dispatch(calculateTotals());
														}}
														sx={{
															color: theme.text,
															bgcolor: darkMode ? "rgba(0,0,0,0.2)" : "#fff",
															boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
															"&:hover": {
																color: theme.primary,
																transform: "scale(1.1)",
															},
															transition: "all 0.2s",
														}}
													>
														<RemoveIcon fontSize="small" />
													</IconButton>

													<Typography
														sx={{
															mx: 2,
															fontWeight: 800,
															color: theme.text,
															minWidth: "20px",
															textAlign: "center",
															fontSize: "1.1rem",
														}}
													>
														{item.quantity}
													</Typography>

													<IconButton
														size="small"
														onClick={() => {
															dispatch(
																increment({
																	uniCode: item.uniCode,
																	size: item.size,
																})
															);
															dispatch(calculateTotals());
														}}
														sx={{
															color: theme.text,
															bgcolor: darkMode ? "rgba(0,0,0,0.2)" : "#fff",
															boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
															"&:hover": {
																color: theme.primary,
																transform: "scale(1.1)",
															},
															transition: "all 0.2s",
														}}
													>
														<AddIcon fontSize="small" />
													</IconButton>
												</Box>

												<Button
													startIcon={<DeleteIcon />}
													size="small"
													color="error"
													sx={{
														textTransform: "none",
														fontSize: "0.8rem",
														fontWeight: 600,
														opacity: 0.8,
														"&:hover": {
															opacity: 1,
															bgcolor: "rgba(255,0,0,0.08)",
															transform: "translateY(-1px)",
														},
													}}
													onClick={() => {
														dispatch(
															remove({
																uniCode: item.uniCode,
																size: item.size,
															})
														);
														dispatch(calculateTotals());
													}}
												>
													Remove
												</Button>
											</Box>
										</Card>
									))}
								</Box>
							)}
						</Grid>

						{/* RIGHT SIDE: CHECKOUT SUMMARY */}
						{items.length > 0 && (
							<Grid item xs={12} md={4}>
								<Card
									sx={{
										background: theme.cardBg,
										backdropFilter: "blur(15px)",
										borderRadius: 4,
										position: "sticky",
										top: 60,
										boxShadow: `0 8px 32px ${
											darkMode
												? "rgba(255, 107, 53, 0.25)"
												: "rgba(213, 35, 0, 0.18)"
										}`,
										border: `2px solid ${
											darkMode
												? "rgba(255, 107, 53, 0.2)"
												: "rgba(213, 35, 0, 0.15)"
										}`,
										overflow: "visible",
									}}
								>
									<CardContent sx={{ p: 3 }}>
										<Typography
											variant="h5"
											sx={{
												color: theme.text,
												fontWeight: 900,
												mb: 3,
												textAlign: "center",
												textTransform: "uppercase",
												letterSpacing: "1px",
											}}
										>
											Tray Summary
										</Typography>

										{/* TABLE INPUT */}
										<Box sx={{ mb: 3 }}>
											<Typography
												fontWeight={700}
												mb={1}
												color={theme.text}
												sx={{ opacity: 0.8, fontSize: "0.9rem" }}
											>
												Dining Detail
											</Typography>
											<TextField
												fullWidth
												type="number"
												placeholder="Enter Table No."
												required={!tableFromStore}
												disabled={!!tableFromStore}
												value={tableFromStore || manualTable}
												onChange={(e) => setManualTable(e.target.value)}
												InputProps={{
													startAdornment: (
														<InputAdornment position="start">
															<TableIcon sx={{ color: theme.primary }} />
														</InputAdornment>
													),
												}}
												sx={{
													"& .MuiOutlinedInput-root": {
														borderRadius: 3,
														bgcolor: darkMode
															? "rgba(0,0,0,0.2)"
															: "rgba(255,255,255,0.4)",
														color: theme.text,
														fontWeight: 700,
														"& fieldset": {
															borderColor: darkMode
																? "rgba(255,255,255,0.1)"
																: "rgba(0,0,0,0.1)",
															borderWidth: "2px",
														},
														"&:hover fieldset": { borderColor: theme.primary },
														"&.Mui-focused fieldset": {
															borderColor: theme.primary,
														},
													},
												}}
											/>
										</Box>

										{error && (
											<Box
												sx={{
													mb: 2,
													p: 1.5,
													bgcolor: "rgba(255,0,0,0.1)",
													borderRadius: 2,
													border: "1px solid red",
												}}
											>
												<Typography
													variant="body2"
													color="error"
													sx={{
														fontWeight: 700,
														textAlign: "center",
														display: "flex",
														alignItems: "center",
														justifyContent: "center",
														gap: 1,
													}}
												>
													⚠️ {error}
												</Typography>
											</Box>
										)}

										{/* 🔴 NEW PRICING BREAKDOWN SECTION */}
										<Box sx={{ mb: 2 }}>
											{/* Subtotal */}
											<Box
												sx={{
													display: "flex",
													justifyContent: "space-between",
													mb: 1,
												}}
											>
												<Typography
													color={theme.text}
													sx={{ opacity: 0.8, fontSize: "0.95rem" }}
												>
													Subtotal
												</Typography>
												<Typography color={theme.text} sx={{ fontWeight: 600 }}>
													₹{totalAmount}
												</Typography>
											</Box>

											{/* GST (Strikethrough) */}
											<Box
												sx={{
													display: "flex",
													justifyContent: "space-between",
													mb: 1,
												}}
											>
												<Typography
													color={theme.text}
													sx={{ opacity: 0.8, fontSize: "0.95rem" }}
												>
													GST (5%)
												</Typography>
												<Box sx={{ display: "flex", gap: 1 }}>
													<Typography
														sx={{
															textDecoration: "line-through",
															opacity: 0.5,
															color: theme.text,
															fontSize: "0.9rem",
														}}
													>
														₹{gstAmount}
													</Typography>
													<Typography
														color="success.main"
														fontWeight={700}
														fontSize="0.95rem"
													>
														₹0
													</Typography>
												</Box>
											</Box>

											{/* Platform Fee (Strikethrough) */}
											<Box
												sx={{
													display: "flex",
													justifyContent: "space-between",
												}}
											>
												<Typography
													color={theme.text}
													sx={{ opacity: 0.8, fontSize: "0.95rem" }}
												>
													Platform Fee
												</Typography>
												<Box sx={{ display: "flex", gap: 1 }}>
													<Typography
														sx={{
															textDecoration: "line-through",
															opacity: 0.5,
															color: theme.text,
															fontSize: "0.9rem",
														}}
													>
														₹{platformFee}
													</Typography>
													<Typography
														color="success.main"
														fontWeight={700}
														fontSize="0.95rem"
													>
														₹0
													</Typography>
												</Box>
											</Box>
										</Box>

										<Divider
											sx={{
												my: 2,
												borderColor: theme.categoryBg,
												opacity: 0.5,
												borderStyle: "dashed",
											}}
										/>

										<Box
											sx={{
												display: "flex",
												justifyContent: "space-between",
												alignItems: "center",
												mb: 3,
											}}
										>
											<Typography
												variant="h6"
												color={theme.text}
												fontWeight={700}
											>
												Total To Pay
											</Typography>
											<Typography
												variant="h4"
												sx={{
													color: theme.primary,
													fontWeight: 900,
													textShadow: `0 2px 10px ${theme.primary}40`,
												}}
											>
												₹{totalAmount}
											</Typography>
										</Box>

										<Button
											fullWidth
											variant="contained"
											size="large"
											disabled={!items.length || loader === "PLACING_ORDER"}
											onClick={handlePlaceOrder}
											startIcon={loader !== "PLACING_ORDER" && <CheckoutIcon />}
											sx={{
												py: 2,
												borderRadius: "30px",
												fontWeight: 900,
												fontSize: "1.1rem",
												letterSpacing: "1px",
												textTransform: "uppercase",
												background: darkMode
													? "linear-gradient(135deg, #ff6b35 0%, #f77f00 100%)"
													: "linear-gradient(135deg, #d62300 0%, #f5a623 100%)",
												boxShadow: `0 10px 25px ${
													darkMode
														? "rgba(255, 107, 53, 0.4)"
														: "rgba(213, 35, 0, 0.4)"
												}`,
												transition: "all 0.3s ease",
												"&:hover": {
													transform: "translateY(-3px) scale(1.02)",
													boxShadow: `0 15px 35px ${
														darkMode
															? "rgba(255, 107, 53, 0.5)"
															: "rgba(213, 35, 0, 0.5)"
													}`,
												},
												"&:disabled": {
													background: "gray",
													color: "rgba(255,255,255,0.7)",
													boxShadow: "none",
												},
											}}
										>
											{loader === "PLACING_ORDER"
												? "Kitchen is confirming..."
												: "Place Order Now"}
										</Button>

										<Button
											fullWidth
											startIcon={<ClearIcon />}
											onClick={() => {
												dispatch(clearCart());
												dispatch(calculateTotals());
											}}
											sx={{
												mt: 2,
												color: theme.text,
												textTransform: "none",
												fontWeight: 600,
												opacity: 0.7,
												borderRadius: "20px",
												"&:hover": {
													opacity: 1,
													background: "rgba(255,0,0,0.08)",
													color: "error.main",
												},
											}}
										>
											Clear Basket
										</Button>
									</CardContent>
								</Card>
							</Grid>
						)}
					</Grid>
				</Container>
			</Box>
		</>
	);
}

export default Cart;
