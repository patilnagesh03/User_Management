import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { useState, useEffect } from "react";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

type Props = {
  open: boolean;
  mode: "add" | "update";
  userForm: any;
  userData: any;
  selectedUser: any | null;
  responseMessage: any | null;
  openMsg: any | null;
  message: any | null;
  errors: any | null;
  setErrors: any | null;
  setUserData: any;
  initialFormState: any;
  setUserForm: React.Dispatch<React.SetStateAction<any>>;
  handleClose: () => void;
  handleSubmit: () => void;
};

export default function UserForm({
  open,
  mode,
  userForm,
  selectedUser,
  initialFormState,
  errors,
  setErrors,
  setUserForm,
  handleClose,
  handleSubmit,
}: Props) {
  const [roles, setRoles] = useState<any[]>([]);

  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const contactRegex = /^[0-9]{10}$/;

    const newErrors = {
      name: !userForm.name ? "Name is required" : null,
      dob: !userForm.dob ? "DOB is required" : null,
      role_id: !userForm.role_id ? "Role is required" : null,

      contact: !userForm.contact
        ? "Contact number is required"
        : !contactRegex.test(userForm.contact)
        ? "Contact must be a valid 10-digit number"
        : null,

      email: !userForm.email
        ? "Email is required"
        : !emailRegex.test(userForm.email)
        ? "Invalid email, please enter a valid email ID"
        : null,
    };

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev: any) => ({ ...prev, [name]: "" })); // Clear error on change
  };

  useEffect(() => {
    if (mode === "update" && selectedUser) {
      setUserForm({
        name: selectedUser.name,
        dob: selectedUser.dob,
        role_id: selectedUser.role,
        contact: selectedUser.contact,
        email: selectedUser.email,
      });
    } else {
      setUserForm(initialFormState);
    }
  }, [mode, selectedUser]);

  // console.log("selected user", selectedUser);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await fetch("http://localhost:5000/users/getRole");
        const data = await res.json();
        setRoles(data);
      } catch (error) {
        console.error("Failed to fetch roles", error);
      }
    };
    fetchRoles();
  }, []);

  // console.log("User form data", userForm);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ textAlign: "center", fontWeight: "bold" }}>
        {mode === "update" ? "Update User" : "Add User"}

        <IconButton
          onClick={handleClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label={errors.name ? errors.name : "Name"}
            type="text"
            name="name"
            value={userForm.name}
            onChange={handleChange}
            fullWidth
            size="small"
            error={!!errors.name}
            // helperText={errors.name}
            inputProps={{ maxLength: 30 }}
          />

          <TextField
            // label="DOB"
            label={errors.name ? errors.dob : "DOB"}
            type="date"
            name="dob"
            value={userForm.dob}
            onChange={handleChange}
            fullWidth
            size="small"
            error={Boolean(errors.dob)}
            // helperText={errors.dob}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: new Date().toISOString().split("T")[0] }}
          />

          <TextField
            select
            // label="Role"
            label={errors.role_id ? errors.role_id : "Role"}
            name="role_id"
            value={userForm.role_id}
            onChange={handleChange}
            fullWidth
            size="small"
            error={Boolean(errors.role_id)}
            // helperText={errors.role_id}
          >
            {roles.map((role) => (
              <MenuItem key={role.role_id} value={role.role_name}>
                {role.role_name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            // label="Contact"
            label={errors.contact ? errors.contact : "Contact"}
            name="contact"
            // type="number"
            value={userForm.contact}
            onChange={handleChange}
            fullWidth
            size="small"
            error={Boolean(errors.contact)}
            // helperText={errors.contact}
            inputProps={{ maxLength: 10 }}
            // inputProps={{ min: 0, max: 10 }}
          />

          <TextField
            // label="Email"
            label={errors.email ? errors.email : "Email"}
            name="email"
            value={userForm.email}
            onChange={handleChange}
            fullWidth
            size="small"
            error={Boolean(errors.email)}
            inputProps={{ maxLength: 40 }}
            // helperText={errors.email}
            // disabled={mode === "update"}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, justifyContent: "center", gap: 2 }}>
        <Button onClick={handleClose} variant="outlined">
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={() => {
            if (!validateForm()) return;
            handleSubmit();
          }}
        >
          {mode === "update" ? "Update User" : "Add User"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
