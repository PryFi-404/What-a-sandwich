import React from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	Card,
	CardContent,
	Typography,
	Grid,
	Container,
	Avatar,
} from "@mui/material";
import { useThemeContext } from "../context/ThemeContext";

// Icons
import {
	Dashboard as DashboardIcon,
	ListAlt as OrderIcon,
	RestaurantMenu as MenuIcon,
	People as UserIcon,
	TableRestaurant as TableIcon,
	Settings as SettingsIcon,
	ArrowForward as ArrowIcon,
} from "@mui/icons-material";

function AdminPages() {
	const navigate = useNavigate();
	const { theme, darkMode } = useThemeContext();

	const cards = [
		{
			title: "Overview Dashboard",
			desc: "Business metrics & daily insights",
			path: "/admin/dashboard",
			icon: <DashboardIcon sx={{ fontSize: 40 }} />,
			color: "#4ecdc4",
		},
		{
			title: "Order Management",
			desc: "View, accept, and track orders",
			path: "/admin/orders",
			icon: <OrderIcon sx={{ fontSize: 40 }} />,
			color: "#ff6b6b",
		},
		{
			title: "Menu Control",
			desc: "Add, edit, or disable menu items",
			path: "/admin/menu-admin",
			icon: <MenuIcon sx={{ fontSize: 40 }} />,
			color: "#ffe66d",
		},
		{
			title: "User Management",
			desc: "Manage customers and staff",
			path: "/admin/edit-user",
			icon: <UserIcon sx={{ fontSize: 40 }} />,
			color: "#1a535c",
		},
		{
			title: "Table Operations",
			desc: "Dine-in tables & QR ordering",
			path: "/admin/table",
			icon: <TableIcon sx={{ fontSize: 40 }} />,
			color: "#f7fff7",
		},
		{
			title: "Admin Settings",
			desc: "Profile & account preferences",
			path: "/admin/profile",
			icon: <SettingsIcon sx={{ fontSize: 40 }} />,
			color: "#6b705c",
		},
	];

	return (
		<Box sx={{ minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
			{/* ---------------- BACKGROUND ANIMATION ---------------- */}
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

			{/* ---------------- FLOATING ELEMENTS ---------------- */}
			<Box
				sx={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
			>
				{[...Array(15)].map((_, i) => (
					<Box
						key={`floater-${i}`}
						sx={{
							position: "absolute",
							fontSize: { xs: "24px", md: "45px" },
							left: `${Math.random() * 100}%`,
							top: `${Math.random() * 100}%`,
							animation: `float ${12 + Math.random() * 10}s linear infinite`,
							opacity: darkMode ? 0.1 : 0.05,
							"@keyframes float": {
								"0%": { transform: "translateY(0) rotate(0deg)" },
								"100%": { transform: "translateY(-100vh) rotate(360deg)" },
							},
						}}
					>
						{["📊", "🍔", "👥", "⚙️", "📈", "🥗"][i % 6]}
					</Box>
				))}
			</Box>

			<Container maxWidth="lg" sx={{ pt: { xs: 4, md: 8 }, pb: 8 }}>
				{/* ---------------- HEADER ---------------- */}
				<Box sx={{ textAlign: "center", mb: 6 }}>
					<Typography
						variant="h3"
						fontWeight="900"
						sx={{
							textTransform: "uppercase",
							background: darkMode
								? "linear-gradient(135deg, #ff6b35 0%, #f77f00 50%, #4ecdc4 100%)"
								: "linear-gradient(135deg, #d62300 0%, #f5a623 50%, #512314 100%)",
							backgroundClip: "text",
							WebkitBackgroundClip: "text",
							WebkitTextFillColor: "transparent",
							letterSpacing: "2px",
							mb: 1,
						}}
					>
						Admin Control Center
					</Typography>
					<Typography variant="h6" color={theme.text} sx={{ opacity: 0.8 }}>
						Manage your restaurant operations from one place
					</Typography>
				</Box>

				{/* ---------------- GRID CARDS ---------------- */}
				<Grid container spacing={4}>
					{cards.map((card) => (
						<Grid item xs={12} sm={6} md={4} key={card.title}>
							<Card
								onClick={() => navigate(card.path)}
								sx={{
									cursor: "pointer",
									height: "100%",
									borderRadius: 4,
									background: theme.cardBg,
									backdropFilter: "blur(12px)",
									border: `1px solid ${
										darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"
									}`,
									boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
									transition: "all 0.3s ease",
									position: "relative",
									overflow: "visible",
									"&:hover": {
										transform: "translateY(-10px)",
										boxShadow: `0 15px 30px ${
											darkMode ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.2)"
										}`,
										borderColor: theme.primary,
									},
								}}
							>
								<CardContent
									sx={{
										p: 4,
										display: "flex",
										flexDirection: "column",
										alignItems: "center",
										textAlign: "center",
									}}
								>
									{/* Icon Circle */}
									<Avatar
										sx={{
											width: 80,
											height: 80,
											bgcolor: darkMode
												? "rgba(255,255,255,0.05)"
												: "rgba(0,0,0,0.05)",
											color: theme.primary,
											mb: 2,
											boxShadow: "inset 0 0 20px rgba(0,0,0,0.1)",
										}}
									>
										{card.icon}
									</Avatar>

									<Typography
										variant="h5"
										fontWeight="800"
										color={theme.text}
										gutterBottom
									>
										{card.title}
									</Typography>

									<Typography
										variant="body1"
										color={theme.text}
										sx={{ opacity: 0.7, mb: 2 }}
									>
										{card.desc}
									</Typography>

									{/* Hover Indicator */}
									<Box
										sx={{
											mt: "auto",
											display: "flex",
											alignItems: "center",
											gap: 1,
											color: theme.primary,
											fontWeight: "bold",
											opacity: 0,
											transform: "translateX(-10px)",
											transition: "0.3s",
											".MuiCard-root:hover &": {
												opacity: 1,
												transform: "translateX(0)",
											},
										}}
									>
										Access <ArrowIcon fontSize="small" />
									</Box>
								</CardContent>
							</Card>
						</Grid>
					))}
				</Grid>
			</Container>
		</Box>
	);
}

export default AdminPages;
