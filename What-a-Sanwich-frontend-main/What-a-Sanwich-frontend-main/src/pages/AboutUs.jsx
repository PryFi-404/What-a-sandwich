import React from "react";
import {
	Box,
	Container,
	Typography,
	Grid,
	Paper,
	Avatar,
	Button,
} from "@mui/material";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import CodeIcon from "@mui/icons-material/Code";
import FavoriteIcon from "@mui/icons-material/Favorite";
import StarIcon from "@mui/icons-material/Star";
import EmojiFoodBeverageIcon from "@mui/icons-material/EmojiFoodBeverage";
import LaptopMacIcon from "@mui/icons-material/LaptopMac";
import DeveloperModeIcon from "@mui/icons-material/DeveloperMode";
import { useNavigate } from "react-router-dom";
import { useThemeContext } from "../context/ThemeContext";

// Placeholder images - Replace these with actual photos later
const OWNER_IMG =
	"https://img.freepik.com/free-photo/portrait-smiling-chef-uniform_329181-675.jpg";
const DEV_IMG =
	"https://img.freepik.com/free-photo/programming-background-with-person-working-with-codes-computer_23-2150010125.jpg";
const TEAM_MEMBER_1_IMG =
	"https://img.freepik.com/free-photo/young-programmer-working-software-code_1098-18619.jpg";
const TEAM_MEMBER_2_IMG =
	"https://img.freepik.com/free-photo/female-web-developer-working-code_1098-18635.jpg";
const SANDWICH_HERO =
	"https://images.unsplash.com/photo-1528735602780-2552fd46c7af?ixlib=rb-4.0.3&auto=format&fit=crop&w=1173&q=80";

function AboutUs() {
	const { darkMode, theme } = useThemeContext();
	const navigate = useNavigate();

	// COLOR LOGIC
	const textColor = darkMode ? "#fff" : "rgba(81, 35, 20, 1)";
	const mutedColor = darkMode
		? "rgba(255,255,255,0.7)"
		: "rgba(81, 35, 20, 0.7)";
	const cardBg = darkMode
		? "rgba(30, 30, 30, 0.6)"
		: "linear-gradient(135deg, #ffffff 0%, #fff8f0 100%)";

	const sectionTitleStyle = {
		fontWeight: 900,
		textTransform: "uppercase",
		letterSpacing: "1px",
		color: textColor,
		mb: 2,
		borderBottom: `3px solid ${theme.primary}`,
		display: "inline-block",
		pb: 1,
	};

	// Reusable Team Card Component
	const TeamCard = ({ img, name, role, desc, icon, borderColor }) => (
		<Paper
			elevation={6}
			sx={{
				p: 4,
				textAlign: "center",
				borderRadius: "16px",
				background: cardBg,
				borderTop: `4px solid ${borderColor}`,
				height: "100%",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				transition: "transform 0.3s ease",
				"&:hover": { transform: "translateY(-5px)" },
			}}
		>
			<Avatar
				src={img}
				sx={{
					width: 120,
					height: 120,
					margin: "0 auto",
					mb: 2,
					border: `4px solid ${borderColor}`,
					boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
					bgcolor: theme.primary,
				}}
			>
				{icon}
			</Avatar>
			<Typography variant="h5" sx={{ fontWeight: 800, color: textColor }}>
				{name}
			</Typography>
			<Typography
				variant="subtitle2"
				sx={{
					color: borderColor,
					fontWeight: 700,
					textTransform: "uppercase",
					mb: 2,
				}}
			>
				{role}
			</Typography>
			<Typography variant="body2" sx={{ color: mutedColor, lineHeight: 1.6 }}>
				"{desc}"
			</Typography>
		</Paper>
	);

	return (
		<Box
			sx={{
				minHeight: "100vh",
				pb: 10,
				background: darkMode
					? "linear-gradient(135deg, rgba(26, 15, 8, 1) 0%, rgba(44, 24, 16, 1) 100%)"
					: "#fdfbf7",
			}}
		>
			{/* HERO SECTION */}
			<Box
				sx={{
					height: { xs: "300px", md: "400px" },
					backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url(${SANDWICH_HERO})`,
					backgroundSize: "cover",
					backgroundPosition: "center",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					flexDirection: "column",
					textAlign: "center",
					px: 2,
				}}
			>
				<Typography
					variant="h2"
					sx={{
						color: "#fff",
						fontWeight: 900,
						textTransform: "uppercase",
						letterSpacing: "2px",
						fontSize: { xs: "2.5rem", md: "4rem" },
						textShadow: "0 4px 10px rgba(0,0,0,0.5)",
					}}
				>
					Our Story
				</Typography>
				<Typography
					variant="h6"
					sx={{
						color: "#f2dec6",
						fontWeight: 600,
						maxWidth: "600px",
						mt: 2,
						textShadow: "0 2px 4px rgba(0,0,0,0.5)",
					}}
				>
					Serving Bhiwani the freshest, most delicious sandwiches with a side of
					love.
				</Typography>
			</Box>

			<Container maxWidth="lg" sx={{ mt: -5 }}>
				{/* INTRO CARD */}
				<Paper
					elevation={10}
					sx={{
						p: { xs: 3, md: 6 },
						borderRadius: "16px",
						background: cardBg,
						backdropFilter: "blur(20px)",
						border: `1px solid ${
							darkMode ? "rgba(255,255,255,0.1)" : "rgba(81, 35, 20, 0.1)"
						}`,
						mb: 6,
					}}
				>
					<Grid container spacing={4} alignItems="center">
						<Grid item xs={12} md={6}>
							<Typography
								variant="h4"
								sx={{ ...sectionTitleStyle, fontSize: "1.8rem" }}
							>
								What's a Sandwich?
							</Typography>
							<Typography
								paragraph
								sx={{ color: textColor, lineHeight: 1.8, fontSize: "1.05rem" }}
							>
								Located in the heart of <strong>Bhiwani</strong>, "What's a
								Sandwich" isn't just a restaurant; it's a passion project. We
								believe that a sandwich is more than just bread and filling—it's
								an art form.
							</Typography>
							<Typography paragraph sx={{ color: mutedColor, lineHeight: 1.8 }}>
								Whether you are craving a cheesy melt, a fresh veggie delight,
								or a spicy paneer tikka stack, we use only the freshest locally
								sourced ingredients to satisfy your hunger.
							</Typography>
						</Grid>
						<Grid item xs={12} md={6}>
							<Box
								sx={{
									display: "grid",
									gridTemplateColumns: "1fr 1fr",
									gap: 2,
								}}
							>
								{[
									{ icon: <StarIcon />, label: "Premium Quality" },
									{ icon: <FavoriteIcon />, label: "Made with Love" },
									{ icon: <EmojiFoodBeverageIcon />, label: "Fresh Coffee" },
									{ icon: <RestaurantIcon />, label: "Dine-in & Delivery" },
								].map((item, index) => (
									<Paper
										key={index}
										elevation={0}
										sx={{
											p: 3,
											textAlign: "center",
											bgcolor: darkMode
												? "rgba(255,255,255,0.05)"
												: "rgba(81, 35, 20, 0.05)",
											borderRadius: "12px",
											border: `1px dashed ${theme.primary}`,
										}}
									>
										<Box
											sx={{
												color: theme.primary,
												mb: 1,
												"& svg": { fontSize: 30 },
											}}
										>
											{item.icon}
										</Box>
										<Typography
											sx={{
												fontWeight: 700,
												color: textColor,
												fontSize: "0.9rem",
											}}
										>
											{item.label}
										</Typography>
									</Paper>
								))}
							</Box>
						</Grid>
					</Grid>
				</Paper>

				{/* TEAM SECTION */}
				<Typography
					variant="h4"
					sx={{
						textAlign: "center",
						color: textColor,
						fontWeight: 900,
						mb: 5,
						textTransform: "uppercase",
					}}
				>
					Meet The Team
				</Typography>

				<Grid container spacing={4} justifyContent="center">
					{/* 1. OWNER CARD */}
					<Grid item xs={12} sm={6} md={6}>
						<TeamCard
							img={OWNER_IMG}
							name="Mohit"
							role="Franchise Owner (Bhiwani)"
							desc="My vision was to bring a world-class sandwich experience to our hometown. I oversee the daily operations to ensure every bite you take is perfect."
							borderColor={theme.primary}
						/>
					</Grid>

					{/* 2. LEAD DEVELOPER */}
					<Grid item xs={12} sm={6} md={6}>
						<TeamCard
							img={DEV_IMG}
							name="Ritesh Sharma"
							role="Lead Developer"
							desc="I architected this platform using the MERN stack to provide a seamless ordering experience. Technology meets Taste right here."
							icon={<CodeIcon sx={{ fontSize: 50 }} />}
							borderColor={theme.secondary}
						/>
					</Grid>

					{/* 3. TEAM MEMBER - Jitin */}
					<Grid item xs={12} sm={6} md={6}>
						<TeamCard
							img={TEAM_MEMBER_1_IMG}
							name="Jitin"
							role="Developing Team"
							desc="Contributed to the backend logic and system stability, ensuring that your orders are processed smoothly and securely."
							icon={<DeveloperModeIcon sx={{ fontSize: 45 }} />}
							borderColor="#4caf50" // Green border
						/>
					</Grid>

					{/* 4. TEAM MEMBER - Ankita */}
					<Grid item xs={12} sm={6} md={6}>
						<TeamCard
							img={TEAM_MEMBER_2_IMG}
							name="Ankita"
							role="Developing Team"
							desc="Focused on the user interface and experience, making sure the website looks beautiful and is easy for everyone to use."
							icon={<LaptopMacIcon sx={{ fontSize: 45 }} />}
							borderColor="#9c27b0" // Purple border
						/>
					</Grid>
				</Grid>

				{/* CTA */}
				<Box sx={{ textAlign: "center", mt: 8, mb: 4 }}>
					<Typography variant="h6" sx={{ color: textColor, mb: 2 }}>
						Ready to taste the magic?
					</Typography>
					<Button
						variant="contained"
						onClick={() => navigate("/menu")}
						sx={{
							background: theme.primary,
							color: "#fff",
							px: 5,
							py: 1.5,
							borderRadius: "30px",
							fontSize: "1.1rem",
							fontWeight: 800,
							boxShadow: "0 10px 20px rgba(214, 35, 0, 0.3)",
							"&:hover": {
								background: theme.primary,
								filter: "brightness(1.1)",
								transform: "scale(1.05)",
							},
						}}
					>
						Order Now
					</Button>
				</Box>
			</Container>
		</Box>
	);
}

export default AboutUs;
