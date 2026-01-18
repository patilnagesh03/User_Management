"use client";

import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Stack,
  IconButton,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  return (
    <Box minHeight="100vh" bgcolor="#f7f9fc">
      {/* HEADER */}
      <AppBar position="static" sx={{ bgcolor: "#213B4E" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, textAlign: "center" }}>
            Administration Dashboard
          </Typography>

          <IconButton color="inherit" onClick={() => router.push("/")}>
            <HomeIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* MAIN CONTENT */}
      <Box
        maxWidth="1200px"
        mx="auto"
        mt={6}
        px={3}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
      >
        {/* LEFT SECTION */}
        <Box maxWidth="550px">
          <Image
            src="/user-fees.png"
            alt="Manage Users and Fees"
            width={550}
            height={350}
            priority
          />

          <Typography variant="h5" fontWeight="bold" mt={3} color="#213B4E">
            Manage Users & Fees
          </Typography>

          <Typography color="text.secondary" mt={1}>
            Easily manage user records and fee details from a single dashboard.
          </Typography>
        </Box>

        {/* RIGHT SECTION */}
        <Stack spacing={3} minWidth={300}>
          <Button
            variant="contained"
            size="large"
            sx={{
              py: 2,
              fontSize: "1rem",
              bgcolor: "#213B4E",
              "&:hover": { bgcolor: "#1a2f3f" },
            }}
            onClick={() => router.push("/user_management")}
          >
            User Management
          </Button>

          <Button
            variant="contained"
            size="large"
            sx={{
              py: 2,
              fontSize: "1rem",
              bgcolor: "#213B4E",
              "&:hover": { bgcolor: "#1a2f3f" },
            }}
            onClick={() => router.push("/fees_management")}
          >
            Fees Management
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
