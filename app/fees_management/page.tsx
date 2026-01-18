"use client";
import * as React from "react";
import { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import { useRouter } from "next/navigation";
import Stack from "@mui/material/Stack";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";

import FeesTable from "@/app/components/FeesTable";
import FeesForm from "@/app/components/FeesForm";

export default function FeesManagement() {
  const router = useRouter();
  const [userData, setUserData] = useState<any[]>([]);
  const [feesData, setFeesData] = useState<any[]>([]);
  const [feesSlab, setFeesSlab] = useState<any[]>([]);
  const [mode, setMode] = useState<"add" | "update">("add");
  const [selectedFees, setSelectedFees] = useState<any | null>(null);
  const [errors, setErrors] = useState<any>({});
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [search, setSearch] = useState("");

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning" | "info";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const initialFeesFormState = {
    user_id: "",
    fees_slab: "",
    fee_concession: "",
    amount_after_concession: "",
    amount_paid: "",
    amount_pending: "",
    payment_date: "",
    description: "",
  };

  const [feesFormData, setFeesFormData] = useState(initialFeesFormState);

  const [open, setOpen] = useState(false);

  // SNACKBAR MESSAGE STATES
  const showSnackbar = (
    message: string,
    severity: "success" | "error" | "warning" | "info" = "success"
  ) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };
  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // handleAddPayment function to open the FeesForm dialog
  const handleAddPayment = () => {
    setOpen(true);
    setFeesFormData(initialFeesFormState);
    setErrors({});
    setMode("add");
  };

  // function to reset the FeesForm data
  // const resetForm = () => {
  //   setFeesFormData({
  //     user_id: "",
  //     fees_slab: "",
  //     fee_concession: "",
  //     amount_after_concession: "",
  //     amount_paid: "",
  //     amount_pending: "",
  //     payment_date: "",
  //     description: "",
  //   });
  //   setSelectedFees(null);
  //   setErrors({});
  // };

  //   handleClose function to close the FeesForm dialog
  const handleClose = () => {
    setOpen(false);
    setErrors({});
  };

  // Fetch user data from the backend API
  const fetchUserData = async () => {
    try {
      const res = await fetch("http://localhost:5000/users/getUsersData");
      const data = await res.json();
      setUserData(data);
    } catch (error) {
      console.error("Failed to fetch users", error);
    }
  };

  // Fetch fees slab data from the backend API
  const fetchFeesSlab = async () => {
    try {
      const res = await fetch("http://localhost:5000/fees/getFeesSlab");
      const data = await res.json();
      setFeesSlab(data);
    } catch (error) {
      console.error("Failed to fetch fees slab", error);
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchFeesSlab();
  }, []);

  // Fetch fees data from the backend API
  // const fetchFeesPaymentData = async () => {
  //   try {
  //     const res = await fetch("http://localhost:5000/fees/getFeesData");
  //     const data = await res.json();
  //     setFeesData(data);
  //   } catch (error) {
  //     console.error("Failed to fetch users", error);
  //   }
  // };
  // useEffect(() => {
  //   fetchFeesPaymentData();
  // }, []);

  // This function is used to fetch users data from DB
  const fetchFeesPaymentData = async (searchValue = "") => {
    try {
      const res = await fetch(
        `http://localhost:5000/fees/getFeesData?search=${encodeURIComponent(
          searchValue
        )}`
      );
      const data = await res.json();
      setFeesData(data);
    } catch (error) {
      console.error("Failed to fetch fees records", error);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFeesPaymentData(search);
    }, 400); // debounce

    return () => clearTimeout(timer);
  }, [search]);

  // handleSunmit function to process form data submission
  const handleSubmit = async () => {
    try {
      const url =
        mode === "add"
          ? "http://localhost:5000/fees/createFeesPayment"
          : `http://localhost:5000/fees/updateFeesPayment/${selectedFees.fee_payment_id}`;

      const method = mode === "add" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feesFormData),
      });

      if (!res.ok) {
        showSnackbar(
          mode === "add"
            ? "User already exists, please try with a different email"
            : "Failed to update user",
          "error"
        );
        return;
      }

      showSnackbar(
        mode === "add"
          ? "Fees added successfully!"
          : "Fees updated successfully!",
        "success"
      );

      if (mode === "update") {
        setOpen(false);
      } else {
        setFeesFormData(initialFeesFormState);
        setOpen(false);
      }

      fetchFeesPaymentData();
    } catch (error) {
      showSnackbar("Something went wrong. Please try again.", "error");
      console.error(error);
    }
  };

  // This function is used to open the confirmation popup.
  const handleOpenPopUp = () => setOpenConfirm(true);

  return (
    <Box
      sx={{
        width: "100vw",
        boxSizing: "border-box",
        minHeight: "100vh",
        bgcolor: "#f7f7f7",
      }}
    >
      {/* Top Navbar */}
      <AppBar position="static" sx={{ bgcolor: "#213B4E" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, textAlign: "center" }}>
            Fees Management
          </Typography>

          <IconButton color="inherit" onClick={() => router.push("/")}>
            <HomeIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Page Container */}
      <Box sx={{ maxWidth: "1410px", mx: "auto", mt: 4, px: 2 }}>
        {/* Search + Buttons */}
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 3 }}
          onChange={(e) => setSearch(e.target.value)}
        >
          {/* Search Input */}
          <TextField
            placeholder="Search"
            variant="outlined"
            size="small"
            // onChange={(e) => setSearch(e.target.value)}
            sx={{ width: 300, mb: 2 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />

          {/* Action Buttons */}
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              color="error"
              sx={{ px: 3 }}
              disabled={selectedIds.length === 0}
              onClick={handleOpenPopUp}
            >
              Delete Payment
            </Button>

            <Button
              variant="contained"
              // color="primary"
              sx={{
                px: 3,
                backgroundColor: "#224b68ff",
                "&:hover": { backgroundColor: "#1e3647ff" },
              }}
              onClick={handleAddPayment}
            >
              Add Payment
            </Button>
          </Stack>
        </Stack>
        {/* Fees Table component */}
        <Paper elevation={2}>
          <FeesTable
            setOpen={setOpen}
            setMode={setMode}
            feesData={feesData}
            selectedFees={selectedFees}
            setSelectedFees={setSelectedFees}
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
            fetchFeesPaymentData={fetchFeesPaymentData}
            showSnackbar={showSnackbar}
            openConfirm={openConfirm}
            setOpenConfirm={setOpenConfirm}
          />
        </Paper>

        {/* Fees Form component */}
        <Paper elevation={2}>
          <FeesForm
            feesFormData={feesFormData}
            setFeesFormData={setFeesFormData}
            mode={mode}
            initialFeesFormState={initialFeesFormState}
            selectedFees={selectedFees}
            open={open}
            handleClose={handleClose}
            handleSubmit={handleSubmit}
            // resetForm={resetForm}
            userData={userData}
            feesSlab={feesSlab}
            errors={errors}
            setErrors={setErrors}
          />
        </Paper>
      </Box>

      {/* Snackbar for feedback messages */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
