import React from "react";
import {
	Box,
	BottomNavigation,
	BottomNavigationAction,
	Badge,
	Paper,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useThemeContext } from "../context/ThemeContext";

function FooterNav() {
	const navigate = useNavigate();
	const location = useLocation();
	const { totalQuantity } = useSelector((state) => state.cart);
	const { darkMode, theme } = useThemeContext();

	const currentPath = location.pathname;

	return (
		<Paper
			sx={{
				position: "fixed",
				bottom: 0,
				left: 0,
				right: 0,
				zIndex: 1200,
				display: { xs: "block", sm: "block", md: "none" },
				background: darkMode
					? "linear-gradient(135deg, rgba(26, 15, 8, 0.98) 0%, rgba(44, 24, 16, 0.98) 100%)"
					: "linear-gradient(135deg, rgba(245, 230, 211, 0.98) 0%, rgba(235, 204, 169, 0.98) 100%)",
				backdropFilter: "blur(12px)",
				boxShadow: darkMode
					? "0 -8px 32px rgba(255, 107, 53, 0.3)"
					: "0 -8px 32px rgba(213, 35, 0, 0.2)",
				borderTop: `2px solid ${theme.primary}`,
			}}
			elevation={10}
		>
			<BottomNavigation
				showLabels
				value={currentPath}
				sx={{
					background: "transparent",
					height: { xs: 70, sm: 75 },
					"& .MuiBottomNavigationAction-root": {
						color: darkMode
							? "rgba(255, 255, 255, 0.5)"
							: "rgba(81, 35, 20, 0.6)",
						minWidth: "auto",
						padding: { xs: "6px 0", sm: "8px 0" },
						transition: "all 0.3s ease",
						"&:hover": {
							color: theme.primary,
							transform: "translateY(-3px)",
						},
					},
					"& .Mui-selected": {
						color: theme.primary,
						fontWeight: 800,
						"& .MuiBottomNavigationAction-label": {
							fontSize: { xs: "0.7rem", sm: "0.75rem" },
							fontWeight: 800,
							marginTop: "4px",
						},
						"& .MuiSvgIcon-root": {
							fontSize: { xs: "1.6rem", sm: "1.8rem" },
							filter: darkMode
								? "drop-shadow(0 4px 8px rgba(255, 107, 53, 0.5))"
								: "drop-shadow(0 4px 8px rgba(213, 35, 0, 0.4))",
						},
					},
					"& .MuiBottomNavigationAction-label": {
						fontSize: { xs: "0.65rem", sm: "0.7rem" },
						fontWeight: 600,
						marginTop: "4px",
						letterSpacing: "0.5px",
					},
					"& .MuiSvgIcon-root": {
						fontSize: { xs: "1.4rem", sm: "1.6rem" },
						transition: "all 0.3s ease",
					},
				}}
			>
				<BottomNavigationAction
					label="Home"
					value="/"
					icon={<HomeIcon />}
					onClick={() => navigate("/")}
				/>

				<BottomNavigationAction
					label="Menu"
					value="/menu"
					icon={<RestaurantMenuIcon />}
					onClick={() => navigate("/menu")}
				/>

				<BottomNavigationAction
					label="Cart"
					value="/cart"
					icon={
						<Badge
							badgeContent={totalQuantity}
							sx={{
								"& .MuiBadge-badge": {
									background: darkMode
										? "linear-gradient(135deg, #ff6b35 0%, #f77f00 100%)"
										: "linear-gradient(135deg, #d62300 0%, #f5a623 100%)",
									color: "#fff",
									fontWeight: 800,
									fontSize: { xs: "0.65rem", sm: "0.7rem" },
									minWidth: { xs: "18px", sm: "20px" },
									height: { xs: "18px", sm: "20px" },
									padding: "0 4px",
									boxShadow: darkMode
										? "0 3px 10px rgba(255, 107, 53, 0.5)"
										: "0 3px 10px rgba(213, 35, 0, 0.4)",
								},
							}}
							invisible={totalQuantity === 0}
						>
							<ShoppingCartIcon />
						</Badge>
					}
					onClick={() => navigate("/cart")}
				/>

				<BottomNavigationAction
					label="Orders"
					value="/order-status"
					icon={<ReceiptLongIcon />}
					onClick={() => navigate("/order-status")}
				/>
			</BottomNavigation>
		</Paper>
	);
}

export default FooterNav;
