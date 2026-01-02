import React, { useEffect, useState } from "react";
import {
	AppBar,
	Toolbar,
	Typography,
	Box,
	IconButton,
	Avatar,
	Menu,
	MenuItem,
	Fade,
	CssBaseline,
} from "@mui/material";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import { useNavigate } from "react-router-dom";
import api from "../api/api.jsx";
import logo from "../assets/logo.png";

import { useAuth } from "../context/AuthContext";
import { useThemeContext } from "../context/ThemeContext";

function MobileNavbar() {
	const navigate = useNavigate();
	const { isAuthenticated, logout, fetchMe } = useAuth();
	const { darkMode, toggleDarkMode, theme } = useThemeContext();

	const [user, setUser] = useState(null);
	const [anchorEl, setAnchorEl] = useState(null);
	const open = Boolean(anchorEl);

	/* ================= FETCH USER ================= */
	useEffect(() => {
		if (!isAuthenticated) return;

		api
			.post("/users/fetchUserDetails", {}, { withCredentials: true })
			.then((res) => setUser(res.data.user))
			.catch(() => setUser(null));
	}, [isAuthenticated]);

	const handleLogout = async () => {
		await logout();
		setUser(null);
		setAnchorEl(null);
		navigate("/login");
	};

	return (
		<>
			<CssBaseline />
			<AppBar
				position="sticky"
				elevation={10}
				sx={{
					display: { xs: "block", md: "none" }, // MOBILE ONLY
					// EXACT GRADIENT FROM NAVBAR
					background: darkMode
						? "linear-gradient(135deg, rgba(26, 15, 8, 0.98) 0%, rgba(44, 24, 16, 0.98) 100%)"
						: "linear-gradient(135deg, rgba(245, 230, 211, 0.98) 0%, rgba(235, 204, 169, 0.98) 100%)",
					backdropFilter: "blur(12px)",
					borderBottom: `2px solid ${theme.primary}`,
					boxShadow: darkMode
						? "0 8px 32px rgba(255, 107, 53, 0.3)"
						: "0 8px 32px rgba(213, 35, 0, 0.2)",
					// ADDED PADDING TO MAKE IT LARGER
					py: 0.5,
				}}
			>
				<Toolbar
					sx={{
						display: "flex",
						justifyContent: "space-between",
						// FORCED MIN-HEIGHT TO MAKE IT LARGER
						minHeight: "70px !important",
					}}
				>
					{/* LOGO */}
					<Box
						onClick={() => navigate("/")}
						sx={{
							display: "flex",
							alignItems: "center",
							gap: 1.5, // Increased gap slightly
							cursor: "pointer",
						}}
					>
						<Box
							component="img"
							src={logo}
							alt="Logo"
							sx={{ height: 40 }} // Increased from 34 to 40
						/>
						<Typography
							sx={{
								fontWeight: 900,
								fontSize: "1.1rem", // Increased font size slightly
								color: darkMode ? "#fff" : "rgba(81, 35, 20, 1)",
								letterSpacing: "0.5px",
								textTransform: "uppercase",
							}}
						>
							What' a Sandwich
						</Typography>
					</Box>

					{/* RIGHT SIDE */}
					<Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
						{/* THEME TOGGLE */}
						<IconButton
							onClick={toggleDarkMode}
							sx={{
								bgcolor: darkMode
									? "rgba(255,107,53,0.1)"
									: "rgba(213, 35, 0, 0.05)",
								border: `1px solid ${theme.primary}`,
								transition: "all 0.3s ease",
								width: 40, // Fixed larger size
								height: 40, // Fixed larger size
								"&:hover": {
									bgcolor: darkMode
										? "rgba(255,107,53,0.2)"
										: "rgba(213, 35, 0, 0.1)",
								},
							}}
						>
							{darkMode ? (
								<Brightness7Icon
									sx={{ color: theme.primary, fontSize: "1.3rem" }}
								/>
							) : (
								<Brightness4Icon
									sx={{ color: theme.primary, fontSize: "1.3rem" }}
								/>
							)}
						</IconButton>

						{/* USER */}
						{user && (
							<>
								<IconButton
									onClick={(e) => setAnchorEl(e.currentTarget)}
									sx={{ p: 0 }}
								>
									<Avatar
										src={user.profilePic?.pictureUrl || ""}
										sx={{
											width: 40, // Increased from 36 to 40
											height: 40, // Increased from 36 to 40
											border: `2px solid ${theme.primary}`,
											bgcolor: theme.secondary,
											fontWeight: 800,
											boxShadow: darkMode
												? "0 4px 12px rgba(255, 107, 53, 0.4)"
												: "0 4px 12px rgba(213, 35, 0, 0.2)",
										}}
									>
										{!user.profilePic?.pictureUrl &&
											user.name?.charAt(0).toUpperCase()}
									</Avatar>
								</IconButton>

								<Menu
									anchorEl={anchorEl}
									open={open}
									onClose={() => setAnchorEl(null)}
									TransitionComponent={Fade}
									PaperProps={{
										sx: {
											mt: 1.5,
											background: darkMode ? "rgba(26, 15, 8, 0.98)" : "#fff",
											backdropFilter: "blur(10px)",
											border: `1px solid ${theme.primary}`,
											borderRadius: "12px",
											minWidth: 160,
											"& .MuiMenuItem-root": {
												fontWeight: 600,
												color: darkMode ? "#fff" : "rgba(81, 35, 20, 1)",
												padding: "10px 16px", // Larger touch targets
												"&:hover": {
													bgcolor: darkMode
														? "rgba(255, 107, 53, 0.1)"
														: "rgba(213, 35, 0, 0.05)",
													color: theme.primary,
												},
											},
										},
									}}
								>
									<MenuItem
										onClick={() => {
											navigate("/profile");
											setAnchorEl(null);
										}}
									>
										Profile
									</MenuItem>
									<MenuItem
										onClick={() => {
											navigate("/aboutus");
											setAnchorEl(null);
										}}
									>
										About Us
									</MenuItem>

									{user.role === "admin" && (
										<MenuItem
											onClick={() => {
												navigate("/admin");
												setAnchorEl(null);
											}}
										>
											Admin Panel
										</MenuItem>
									)}
									{(user.role === "chef" || user.role === "admin") && (
										// {user.role === "chef" && (
										<MenuItem
											onClick={() => {
												navigate("/chef/orders");
												setAnchorEl(null);
											}}
										>
											Chef Orders
										</MenuItem>
									)}

									<MenuItem onClick={handleLogout}>Logout</MenuItem>
								</Menu>
							</>
						)}

						{/* LOGIN */}
						{!user && (
							<Typography
								onClick={() => navigate("/login")}
								sx={{
									fontWeight: 800,
									cursor: "pointer",
									fontSize: "1rem",
									color: theme.primary,
									padding: "8px 16px",
									borderRadius: "8px",
									transition: "all 0.3s ease",
									"&:hover": {
										bgcolor: darkMode
											? "rgba(255,107,53,0.1)"
											: "rgba(213, 35, 0, 0.05)",
									},
								}}
							>
								Login
							</Typography>
						)}
					</Box>
				</Toolbar>
			</AppBar>
		</>
	);
}

export default MobileNavbar;
