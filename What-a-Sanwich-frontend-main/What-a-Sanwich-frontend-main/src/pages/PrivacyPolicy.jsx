import React from "react";
import {
	Box,
	Container,
	Typography,
	Paper,
	Divider,
	List,
	ListItem,
	ListItemIcon,
	ListItemText,
} from "@mui/material";
import SecurityIcon from "@mui/icons-material/Security";
import CookieIcon from "@mui/icons-material/Cookie";
import ShareIcon from "@mui/icons-material/Share";
import ContactSupportIcon from "@mui/icons-material/ContactSupport";
import { useThemeContext } from "../context/ThemeContext";

function PrivacyPolicy() {
	const { darkMode, theme } = useThemeContext();

	const textColor = darkMode ? "#fff" : "rgba(81, 35, 20, 1)";
	const sectionTitleColor = theme.primary; // Orange/Red

	return (
		<Box
			sx={{
				minHeight: "100vh",
				pt: 4,
				pb: 8,
				// Page Background matches Navbar Theme
				background: darkMode
					? "linear-gradient(135deg, rgba(26, 15, 8, 1) 0%, rgba(44, 24, 16, 1) 100%)"
					: "#fdfbf7",
			}}
		>
			<Container maxWidth="md">
				<Paper
					elevation={10}
					sx={{
						p: { xs: 3, md: 6 },
						borderRadius: "16px",
						// Card Background
						background: darkMode
							? "rgba(30, 30, 30, 0.6)"
							: "linear-gradient(135deg, #ffffff 0%, #fff8f0 100%)",
						backdropFilter: "blur(20px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(81, 35, 20, 0.1)"
						}`,
						boxShadow: darkMode
							? "0 8px 32px rgba(255, 107, 53, 0.1)"
							: "0 8px 32px rgba(213, 35, 0, 0.05)",
					}}
				>
					{/* Header */}
					<Box sx={{ mb: 4, textAlign: "center" }}>
						<Typography
							variant="h3"
							sx={{
								fontWeight: 900,
								color: textColor,
								mb: 1,
								fontSize: { xs: "2rem", md: "3rem" },
								textTransform: "uppercase",
							}}
						>
							Privacy Policy
						</Typography>
						<Typography
							variant="subtitle1"
							sx={{ color: theme.primary, fontWeight: 600 }}
						>
							Last Updated: {new Date().toLocaleDateString()}
						</Typography>
					</Box>

					<Divider sx={{ mb: 4, borderColor: theme.primary, opacity: 0.5 }} />

					{/* Content Section */}
					<Box sx={{ color: textColor }}>
						<Typography paragraph sx={{ lineHeight: 1.8, fontSize: "1.05rem" }}>
							At <strong>What's a Sandwich</strong>, we value your trust and are
							committed to protecting your personal information. This Privacy
							Policy outlines how we collect, use, and safeguard your data when
							you use our website and services.
						</Typography>

						<Box sx={{ mt: 4 }}>
							<Box
								sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1.5 }}
							>
								<SecurityIcon sx={{ color: sectionTitleColor, fontSize: 30 }} />
								<Typography variant="h5" sx={{ fontWeight: 800 }}>
									Information We Collect
								</Typography>
							</Box>
							<Typography paragraph sx={{ opacity: 0.9 }}>
								We collect information you provide directly to us, such as when
								you create an account, place an order, or contact customer
								support. This includes your name, email address, phone number,
								and delivery address.
							</Typography>
						</Box>

						<Box sx={{ mt: 4 }}>
							<Box
								sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1.5 }}
							>
								<CookieIcon sx={{ color: sectionTitleColor, fontSize: 30 }} />
								<Typography variant="h5" sx={{ fontWeight: 800 }}>
									Cookies & Tracking
								</Typography>
							</Box>
							<Typography paragraph sx={{ opacity: 0.9 }}>
								We use cookies to enhance your browsing experience, analyze site
								traffic, and personalize content. You can choose to disable
								cookies through your browser settings, though some features of
								our site may not function properly.
							</Typography>
						</Box>

						<Box sx={{ mt: 4 }}>
							<Box
								sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1.5 }}
							>
								<ShareIcon sx={{ color: sectionTitleColor, fontSize: 30 }} />
								<Typography variant="h5" sx={{ fontWeight: 800 }}>
									Data Sharing
								</Typography>
							</Box>
							<Typography paragraph sx={{ opacity: 0.9 }}>
								We do not sell your personal data. We may share your information
								with trusted third-party service providers (like delivery
								partners or payment gateways) solely for the purpose of
								fulfilling your orders.
							</Typography>
						</Box>

						<Box sx={{ mt: 4 }}>
							<Box
								sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1.5 }}
							>
								<ContactSupportIcon
									sx={{ color: sectionTitleColor, fontSize: 30 }}
								/>
								<Typography variant="h5" sx={{ fontWeight: 800 }}>
									Contact Us
								</Typography>
							</Box>
							<Typography paragraph sx={{ opacity: 0.9 }}>
								If you have questions about this policy, please contact us at{" "}
								<strong>whatasandwich.bhiwani@gmail.com</strong>.
							</Typography>
						</Box>
					</Box>
				</Paper>
			</Container>
		</Box>
	);
}

export default PrivacyPolicy;
