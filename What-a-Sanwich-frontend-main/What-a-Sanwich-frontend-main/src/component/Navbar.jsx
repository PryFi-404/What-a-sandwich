import React, { useEffect, useState } from "react";
import logo from "../assets/logo.png";

import {
	AppBar,
	Toolbar,
	Typography,
	Menu,
	MenuItem,
	Box,
	Button,
	Badge,
	Avatar,
	IconButton,
	Fade,
	CssBaseline, // Added this to remove default browser gaps
} from "@mui/material";

import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";

import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../api/api.jsx";

import { useAuth } from "../context/AuthContext";
import { useThemeContext } from "../context/ThemeContext";

function Navbar() {
	const navigate = useNavigate();
	const location = useLocation();
	const { logout } = useAuth();
	const { totalQuantity } = useSelector((state) => state.cart);

	const { darkMode, toggleDarkMode, theme } = useThemeContext();

	const [anchorElUser, setAnchorElUser] = useState(null);
	const [user, setUser] = useState(null);

	/* ================= FETCH USER ================= */
	useEffect(() => {
		api
			.post("/users/fetchUserDetails", {}, { withCredentials: true })
			.then((res) => setUser(res.data.user))
			.catch(() => setUser(null));
	}, []);

	const handleOpenUserMenu = (e) => setAnchorElUser(e.currentTarget);
	const handleCloseUserMenu = () => setAnchorElUser(null);

	const handleLogout = async () => {
		await logout();
		setUser(null);
		handleCloseUserMenu();
		navigate("/login");
	};

	const role = user?.role;

	// STYLING LOGIC EXTRACTED FROM FOOTERNAV
	const navButtonStyle = (path) => {
		const isActive = location.pathname === path;
		return {
			color: isActive
				? theme.primary
				: darkMode
				? "rgba(255, 255, 255, 0.5)"
				: "rgba(81, 35, 20, 0.6)",
			fontWeight: isActive ? 800 : 600,
			fontSize: "0.9rem",
			mx: 1,
			transition: "all 0.3s ease",
			textTransform: "none",
			letterSpacing: "0.5px",
			"&:hover": {
				color: theme.primary,
				transform: "translateY(-3px)",
				background: "transparent",
			},
			"& .MuiSvgIcon-root": isActive
				? {
						filter: darkMode
							? "drop-shadow(0 4px 8px rgba(255, 107, 53, 0.5))"
							: "drop-shadow(0 4px 8px rgba(213, 35, 0, 0.4))",
				  }
				: {},
		};
	};

	return (
		<>
			{/* CssBaseline removes the default 8px margin from the browser body */}
			<CssBaseline />

			<AppBar
				position="sticky"
				elevation={10}
				sx={{
					display: { xs: "none", md: "flex" },
					// Force full width and no margins
					width: "100%",
					maxWidth: "100%",
					left: 0,
					top: 0,
					right: 0,
					margin: 0,

					// BACKGROUND GRADIENT
					background: darkMode
						? "linear-gradient(135deg, rgba(26, 15, 8, 0.98) 0%, rgba(44, 24, 16, 0.98) 100%)"
						: "linear-gradient(135deg, rgba(245, 230, 211, 0.98) 0%, rgba(235, 204, 169, 0.98) 100%)",
					backdropFilter: "blur(12px)",
					// BORDER
					borderBottom: `2px solid ${theme.primary}`,
					// SHADOW
					boxShadow: darkMode
						? "0 8px 32px rgba(255, 107, 53, 0.3)"
						: "0 8px 32px rgba(213, 35, 0, 0.2)",
					px: { md: 2, lg: 4 },
				}}
			>
				<Toolbar>
					{/* LOGO SECTION */}
					<Box
						onClick={() => navigate("/")}
						sx={{
							flexGrow: 1,
							display: "flex",
							alignItems: "center",
							gap: 1.5,
							cursor: "pointer",
						}}
					>
						<Box
							component="img"
							src={logo}
							alt="Logo"
							sx={{
								height: 45,
								filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
							}}
						/>
						<Typography
							sx={{
								fontWeight: 900,
								letterSpacing: "1px",
								fontSize: "1.2rem",
								color: darkMode ? "#fff" : "rgba(81, 35, 20, 1)",
								textTransform: "uppercase",
							}}
						>
							What' a Sandwich
						</Typography>
					</Box>

					{/* USER ROUTES */}
					{user && (
						<Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
							<Button
								sx={navButtonStyle("/menu")}
								onClick={() => navigate("/menu")}
							>
								Menu
							</Button>

							<Button
								sx={navButtonStyle("/cart")}
								onClick={() => navigate("/cart")}
							>
								<Badge
									badgeContent={totalQuantity}
									sx={{
										"& .MuiBadge-badge": {
											background: darkMode
												? "linear-gradient(135deg, #ff6b35 0%, #f77f00 100%)"
												: "linear-gradient(135deg, #d62300 0%, #f5a623 100%)",
											color: "#fff",
											fontWeight: 800,
											boxShadow: darkMode
												? "0 3px 10px rgba(255, 107, 53, 0.5)"
												: "0 3px 10px rgba(213, 35, 0, 0.4)",
										},
									}}
									invisible={totalQuantity === 0}
								>
									Cart
								</Badge>
							</Button>

							<Button
								sx={navButtonStyle("/order-status")}
								onClick={() => navigate("/order-status")}
							>
								Orders
							</Button>
						</Box>
					)}

					{/* ROLE BASED BUTTONS */}
					{user && (role === "chef" || role === "admin") && (
						<Button
							sx={navButtonStyle("/chef/orders")}
							onClick={() => navigate("/chef/orders")}
						>
							Chef
						</Button>
					)}

					{user && role === "admin" && (
						<Button
							sx={navButtonStyle("/admin")}
							onClick={() => navigate("/admin")}
						>
							Admin
						</Button>
					)}

					{/* THEME TOGGLE */}
					<IconButton
						onClick={toggleDarkMode}
						sx={{
							ml: 2,
							bgcolor: darkMode
								? "rgba(255,107,53,0.1)"
								: "rgba(213, 35, 0, 0.05)",
							border: `1px solid ${theme.primary}`,
							transition: "all 0.3s ease",
							"&:hover": {
								transform: "rotate(180deg) scale(1.1)",
								bgcolor: darkMode
									? "rgba(255,107,53,0.2)"
									: "rgba(213, 35, 0, 0.1)",
							},
						}}
					>
						{darkMode ? (
							<Brightness7Icon sx={{ color: theme.primary }} />
						) : (
							<Brightness4Icon sx={{ color: theme.primary }} />
						)}
					</IconButton>

					{/* LOGIN / AVATAR */}
					{!user ? (
						<Button
							variant="contained"
							sx={{
								ml: 2,
								background: theme.primary,
								fontWeight: 800,
								borderRadius: "8px",
								"&:hover": {
									background: theme.primary,
									filter: "brightness(1.1)",
									transform: "translateY(-2px)",
								},
							}}
							onClick={() => navigate("/login")}
						>
							Login
						</Button>
					) : (
						<IconButton onClick={handleOpenUserMenu} sx={{ ml: 2, p: 0.5 }}>
							<Avatar
								src={user.profilePic?.pictureUrl || ""}
								sx={{
									width: 42,
									height: 42,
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
					)}

					<Menu
						anchorEl={anchorElUser}
						open={Boolean(anchorElUser)}
						onClose={handleCloseUserMenu}
						TransitionComponent={Fade}
						PaperProps={{
							sx: {
								mt: 1.5,
								background: darkMode ? "rgba(26, 15, 8, 0.98)" : "#fff",
								backdropFilter: "blur(10px)",
								border: `1px solid ${theme.primary}`,
								borderRadius: "12px",
								minWidth: 150,
								"& .MuiMenuItem-root": {
									fontWeight: 600,
									color: darkMode ? "#fff" : "rgba(81, 35, 20, 1)",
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
								handleCloseUserMenu();
							}}
						>
							Profile
						</MenuItem>
						<MenuItem
							onClick={() => {
								navigate("/aboutus");
								handleCloseUserMenu();
							}}
						>
							About Us
						</MenuItem>
						<MenuItem onClick={handleLogout}>Logout</MenuItem>
					</Menu>
				</Toolbar>
			</AppBar>
		</>
	);
}

export default Navbar;
