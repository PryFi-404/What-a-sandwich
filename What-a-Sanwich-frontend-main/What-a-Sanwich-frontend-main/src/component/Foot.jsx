import React from "react";
import {
	Box,
	Container,
	Grid,
	Typography,
	IconButton,
	Link,
	Divider,
} from "@mui/material";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import TwitterIcon from "@mui/icons-material/Twitter";
import YouTubeIcon from "@mui/icons-material/YouTube";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

import { useThemeContext } from "../context/ThemeContext";

function Footer() {
	const { darkMode, theme } = useThemeContext();
	const navigate = useNavigate();

	// COLOR LOGIC (Synced with Navbar)
	const textColor = darkMode ? "#fff" : "rgba(81, 35, 20, 1)";
	const subTextColor = darkMode
		? "rgba(255, 255, 255, 0.7)"
		: "rgba(81, 35, 20, 0.7)";

	const socialIconStyle = {
		color: textColor,
		transition: "all 0.3s ease",
		"&:hover": {
			color: theme.primary,
			transform: "translateY(-3px)",
		},
	};

	const linkStyle = {
		color: subTextColor,
		textDecoration: "none",
		fontWeight: 600,
		fontSize: "0.95rem",
		cursor: "pointer",
		display: "block",
		marginBottom: "8px",
		transition: "all 0.3s ease",
		"&:hover": {
			color: theme.primary,
			paddingLeft: "5px",
		},
	};

	return (
		<Box
			component="footer"
			sx={{
				// HIDE ON MOBILE (xs), SHOW ON DESKTOP (md)
				display: { xs: "none", md: "block" },

				// EXACT GRADIENT FROM NAVBAR
				background: darkMode
					? "linear-gradient(135deg, rgba(26, 15, 8, 0.98) 0%, rgba(44, 24, 16, 0.98) 100%)"
					: "linear-gradient(135deg, rgba(245, 230, 211, 0.98) 0%, rgba(235, 204, 169, 0.98) 100%)",
				// Top Border matching Navbar's styling
				borderTop: `2px solid ${theme.primary}`,
				pt: 6,
				pb: 4,
				mt: "auto",
			}}
		>
			<Container maxWidth="lg">
				<Grid container spacing={5}>
					{/* COLUMN 1: BRAND & LOGO */}
					<Grid item xs={12} md={4}>
						<Box
							sx={{
								display: "flex",
								alignItems: "center",
								gap: 1.5,
								mb: 2,
							}}
						>
							<Box component="img" src={logo} alt="Logo" sx={{ height: 50 }} />
							<Typography
								variant="h6"
								sx={{
									fontWeight: 900,
									textTransform: "uppercase",
									color: textColor,
									letterSpacing: "1px",
								}}
							>
								What's a Sandwich
							</Typography>
						</Box>
						<Typography
							sx={{
								color: subTextColor,
								mb: 3,
								lineHeight: 1.6,
								fontSize: "0.9rem",
							}}
						>
							Crafting the perfect sandwich with love, fresh ingredients, and a
							touch of magic. Taste the difference in every bite.
						</Typography>

						{/* SOCIAL ICONS */}
						<Box sx={{ display: "flex", gap: 1 }}>
							<IconButton sx={socialIconStyle}>
								<InstagramIcon />
							</IconButton>
							<IconButton sx={socialIconStyle}>
								<FacebookIcon />
							</IconButton>
							<IconButton sx={socialIconStyle}>
								<TwitterIcon />
							</IconButton>
							<IconButton sx={socialIconStyle}>
								<YouTubeIcon />
							</IconButton>
						</Box>
					</Grid>

					{/* COLUMN 2: QUICK LINKS */}
					<Grid item xs={12} sm={6} md={4}>
						<Typography
							variant="h6"
							sx={{
								fontWeight: 800,
								color: textColor,
								mb: 3,
								textTransform: "uppercase",
								fontSize: "1.1rem",
							}}
						>
							Quick Links
						</Typography>
						<Box>
							<Link sx={linkStyle} onClick={() => navigate("/")}>
								Home
							</Link>
							<Link sx={linkStyle} onClick={() => navigate("/menu")}>
								Our Menu
							</Link>
							<Link sx={linkStyle} onClick={() => navigate("/cart")}>
								Your Cart
							</Link>
							<Link sx={linkStyle} onClick={() => navigate("/order-status")}>
								Track Order
							</Link>
							<Link sx={linkStyle} onClick={() => navigate("/profile")}>
								My Account
							</Link>
							<Link sx={linkStyle} onClick={() => navigate("/aboutUs")}>
								About Us
							</Link>
						</Box>
					</Grid>

					{/* COLUMN 3: CONTACT INFO */}
					<Grid item xs={12} sm={6} md={4}>
						<Typography
							variant="h6"
							sx={{
								fontWeight: 800,
								color: textColor,
								mb: 3,
								textTransform: "uppercase",
								fontSize: "1.1rem",
							}}
						>
							Contact Us
						</Typography>

						<Box sx={{ display: "flex", gap: 2, mb: 2 }}>
							<LocationOnIcon sx={{ color: theme.primary }} />
							<Typography sx={{ color: subTextColor, fontSize: "0.95rem" }}>
								Near Opposite HUDA Park, <br />
								Housing Board Colony, <br />
								Bhiwani, Haryana
							</Typography>
						</Box>

						<Box sx={{ display: "flex", gap: 2, mb: 2 }}>
							<EmailIcon sx={{ color: theme.primary }} />
							<Link
								href="mailto:whatasandwich.bhiwani@gmail.com"
								sx={{
									color: subTextColor,
									fontSize: "0.95rem",
									textDecoration: "none",
									"&:hover": { color: theme.primary },
								}}
							>
								whatasandwich.bhiwani@gmail.com
							</Link>
						</Box>

						{/* <Box sx={{ display: "flex", gap: 2 }}>
							<PhoneIcon sx={{ color: theme.primary }} />
							<Typography sx={{ color: subTextColor, fontSize: "0.95rem" }}>
								+91 
							</Typography>
						</Box> */}
					</Grid>
				</Grid>

				<Divider
					sx={{
						my: 4,
						borderColor: darkMode
							? "rgba(255, 255, 255, 0.1)"
							: "rgba(81, 35, 20, 0.1)",
					}}
				/>

				{/* BOTTOM SECTION */}
				<Box
					sx={{
						display: "flex",
						justifyContent: "space-between",
						flexDirection: { xs: "column", sm: "row" },
						alignItems: "center",
						gap: 2,
					}}
				>
					<Typography
						sx={{
							color: subTextColor,
							fontSize: "0.85rem",
							fontWeight: 600,
						}}
					>
						© {new Date().getFullYear()} What's a Sandwich. All rights reserved.
					</Typography>

					<Box sx={{ display: "flex", gap: 3 }}>
						<Link
							sx={{ ...linkStyle, fontSize: "0.85rem", m: 0 }}
							onClick={() => navigate("/privacyPolicy")}
						>
							Privacy Policy
						</Link>
						<Link
							sx={{ ...linkStyle, fontSize: "0.85rem", m: 0 }}
							onClick={() => navigate("/termsAndCondition")}
						>
							Terms of Service
						</Link>
					</Box>
				</Box>
			</Container>
		</Box>
	);
}

export default Footer;
