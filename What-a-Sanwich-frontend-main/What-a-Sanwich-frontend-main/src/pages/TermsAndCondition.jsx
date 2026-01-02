import React from "react";
import { Box, Container, Typography, Paper, Divider } from "@mui/material";
import GavelIcon from "@mui/icons-material/Gavel";
import { useThemeContext } from "../context/ThemeContext";

function TermsConditions() {
	const { darkMode, theme } = useThemeContext();

	const textColor = darkMode ? "#fff" : "rgba(81, 35, 20, 1)";
	const headingStyle = {
		fontWeight: 800,
		color: textColor,
		mt: 4,
		mb: 2,
		display: "flex",
		alignItems: "center",
		gap: 1,
	};

	return (
		<Box
			sx={{
				minHeight: "100vh",
				pt: 4,
				pb: 8,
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
					<Box sx={{ mb: 4, textAlign: "center" }}>
						<GavelIcon sx={{ fontSize: 50, color: theme.primary, mb: 2 }} />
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
							Terms of Service
						</Typography>
						<Typography
							variant="subtitle1"
							sx={{ color: theme.primary, fontWeight: 600 }}
						>
							Effective Date: {new Date().toLocaleDateString()}
						</Typography>
					</Box>

					<Divider sx={{ mb: 4, borderColor: theme.primary, opacity: 0.5 }} />

					<Box sx={{ color: textColor }}>
						<Typography paragraph sx={{ fontSize: "1.1rem", fontWeight: 600 }}>
							Welcome to What's a Sandwich. By accessing our website and
							ordering our delicious food, you agree to the following terms and
							conditions.
						</Typography>

						<Typography variant="h5" sx={headingStyle}>
							1. Acceptance of Terms
						</Typography>
						<Typography paragraph sx={{ opacity: 0.9, lineHeight: 1.8 }}>
							By accessing and using this website, you accept and agree to be
							bound by the terms and provision of this agreement. In addition,
							when using these particular services, you shall be subject to any
							posted guidelines or rules applicable to such services.
						</Typography>

						<Typography variant="h5" sx={headingStyle}>
							2. Orders & Payments
						</Typography>
						<Typography paragraph sx={{ opacity: 0.9, lineHeight: 1.8 }}>
							All orders are subject to availability and confirmation of the
							order price. Dispatch times may vary according to availability and
							subject to any delays resulting from postal delays or force
							majeure for which we will not be responsible.
						</Typography>

						<Typography variant="h5" sx={headingStyle}>
							3. Food Safety & Allergens
						</Typography>
						<Typography paragraph sx={{ opacity: 0.9, lineHeight: 1.8 }}>
							While we take every care to ensure our food is safe, our kitchen
							handles nuts, gluten, dairy, and other allergens. We cannot
							guarantee that our products are free from allergens. Please
							contact us directly if you have severe allergies.
						</Typography>

						<Typography variant="h5" sx={headingStyle}>
							4. Cancellation & Refunds
						</Typography>
						<Typography paragraph sx={{ opacity: 0.9, lineHeight: 1.8 }}>
							Orders can only be cancelled within 5 minutes of placement.
							Refunds for valid cancellations will be processed to the original
							payment method within 5-7 business days.
						</Typography>
					</Box>
				</Paper>
			</Container>
		</Box>
	);
}

export default TermsConditions;
