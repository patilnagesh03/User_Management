"use client";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import HomeIcon from "@mui/icons-material/Home";
import IconButton from "@mui/material/IconButton";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import Table from "@/app/components/Table";
import UserForm from "@/app/components/UserForm";
import { setTimeout } from "timers";

export default function UserManagementDashboard() {
  const [userData, setUserData] = useState<any[]>([]);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "update">("add");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const router = useRouter();

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning" | "info";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const initialFormState = {
    user_id: null,
    name: "",
    dob: "",
    role_id: "",
    contact: "",
    email: "",
  };
  const [userForm, setUserForm] = useState(initialFormState);

  const [errors, setErrors] = useState({
    name: false,
    dob: false,
    role_id: false,
    contact: false,
    email: false,
  });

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

  // Function to open Add user form
  const handleAddUser = () => {
    setUserForm(initialFormState);
    setSelectedUser(null);
    setMode("add");
    setOpen(true);
  };

  // Function to close the form
  const handleClose = () => {
    setOpen(false);
    setErrors({
      name: false,
      dob: false,
      role_id: false,
      contact: false,
      email: false,
    });
  };

  // handleSubmit function to Store the user's data into DB
  // const handleSubmit = async () => {
  //   try {
  //     const url =
  //       mode === "add"
  //         ? "http://localhost:5000/users/createUser"
  //         : `http://localhost:5000/users/updateUser/${selectedUser.user_id}`;

  //     const method = mode === "add" ? "POST" : "PUT";

  //     const res = await fetch(url, {
  //       method,
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify(userForm),
  //     });

  //     setResponseMessage(res.ok);

  //     // console.log("RESPONSE MESSAGE", responseMessage);

  //     if (!res.ok) {
  //       if (mode === "add") {
  //         setMessage("User already exists");
  //       } else {
  //         setMessage("Failed to update user");
  //       }
  //     } else {
  //       if (mode === "add") {
  //         setMessage("User added successfully!");
  //       } else {
  //         setMessage("User data updated successfully!");
  //         // setOpen(false);
  //       }
  //     }
  //     setOpenMsg(true);
  //     setOpen(false);
  //     // setUserForm(initialFormState);
  //     fetchUserData();

  //     setTimeout(() => {
  //       setOpenMsg(false);
  //     }, 3000);
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  const handleSubmit = async () => {
    try {
      const url =
        mode === "add"
          ? "http://localhost:5000/users/createUser"
          : `http://localhost:5000/users/updateUser/${selectedUser.user_id}`;

      const method = mode === "add" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm),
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
          ? "User added successfully!"
          : "User updated successfully!",
        "success"
      );

      setOpen(false);
      fetchUserData();
    } catch (error) {
      showSnackbar("Something went wrong. Please try again.", "error");
      console.error(error);
    }
  };

  // This function is used to fetch users data from DB
  const fetchUserData = async (searchValue = "") => {
    try {
      const res = await fetch(
        `http://localhost:5000/users/getUsersData?search=${encodeURIComponent(
          searchValue
        )}`
      );
      const data = await res.json();
      setUserData(data);
    } catch (error) {
      console.error("Failed to fetch users", error);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUserData(search);
    }, 400); // debounce

    return () => clearTimeout(timer);
  }, [search]);

  // This function is used to open the confirmation popup.
  const handleOpenPopUp = () => setOpenConfirm(true);

  // console.log("SELECTED IDS", selectedIds);

  return (
    <Box sx={{ width: "100%", minHeight: "100vh", bgcolor: "#f7f7f7" }}>
      {/* Top Navbar */}
      <AppBar position="static" sx={{ bgcolor: "#213B4E" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, textAlign: "center" }}>
            User Management
          </Typography>

          <IconButton color="inherit" onClick={() => router.push("/")}>
            <HomeIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Page Container */}
      <Box sx={{ maxWidth: "1200px", mx: "auto", mt: 4, px: 2 }}>
        {/* Search + Buttons */}
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 3 }}
        >
          {/* Search Input */}
          <TextField
            placeholder="Search"
            variant="outlined"
            size="small"
            onChange={(e) => setSearch(e.target.value)}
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
              Delete User
            </Button>

            <Button
              variant="contained"
              // color="primary"
              sx={{
                px: 3,
                backgroundColor: "#224b68ff",
                "&:hover": { backgroundColor: "#1e3647ff" },
              }}
              onClick={handleAddUser}
            >
              Add User
            </Button>
          </Stack>
        </Stack>

        {/* Table Container */}
        <Paper elevation={2}>
          <Table
            setMode={setMode}
            setOpen={setOpen}
            usersData={userData}
            openConfirm={openConfirm}
            selectedUser={selectedUser}
            setSelectedUser={setSelectedUser}
            setOpenConfirm={setOpenConfirm}
            fetchUserData={fetchUserData}
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
            showSnackbar={showSnackbar}
          />
        </Paper>

        {/* User Form Container */}
        <Paper elevation={2}>
          <UserForm
            initialFormState={initialFormState}
            mode={mode}
            userData={userData}
            setUserData={setUserData}
            userForm={userForm}
            selectedUser={selectedUser}
            setUserForm={setUserForm}
            open={open}
            handleClose={handleClose}
            handleSubmit={handleSubmit}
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
