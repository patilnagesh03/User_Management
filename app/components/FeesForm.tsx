"use client";

import { useEffect } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

type Props = {
  open: boolean;
  handleClose: () => void;
  handleSubmit: (data: any) => void;
  setFeesFormData: any;
  feesFormData: any;
  resetForm: any;
  userData: any;
  feesSlab: any;
  errors: any;
  setErrors: any;
  mode: any;
  selectedFees: any;
  initialFeesFormState: any;
};

export default function FeesForm({
  open,
  handleClose,
  handleSubmit,
  feesFormData,
  setFeesFormData,
  resetForm,
  userData,
  feesSlab,
  mode,
  selectedFees,
  initialFeesFormState,
  errors,
  setErrors,
}: Props) {
  /* ------------------ AUTO CALCULATION ------------------ */
  useEffect(() => {
    const slab = Number(feesFormData.fees_slab) || 0;
    const concession = Number(feesFormData.fee_concession) || 0;
    const paid = Number(feesFormData.amount_paid) || 0;

    // 1️⃣ Amount After Concession
    const afterConcession = slab - concession;

    // 2️⃣ Amount Pending
    const pending = afterConcession - paid;

    setFeesFormData((prev: any) => ({
      ...prev,
      amount_after_concession:
        afterConcession >= 0 ? afterConcession.toString() : "0",
      amount_pending: pending >= 0 ? pending.toString() : "0",
    }));
  }, [
    feesFormData.fees_slab,
    feesFormData.fee_concession,
    feesFormData.amount_paid,
  ]);

  /* ------------------ HANDLERS ------------------ */

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // 1️⃣ Handle Fee Concession
    if (name === "fee_concession") {
      const slab = Number(feesFormData.fees_slab) || 0;
      const concession = Number(value) || 0;

      // const safeConcession = concession > slab ? slab : concession;
      const safeConcession = concession;
      const afterConcession = slab - safeConcession;

      if (concession > slab) {
        setErrors((prev: any) => ({
          ...prev,
          fee_concession: "Concession cannot exceed fees slab amount",
        }));
        return;
      }

      setFeesFormData((prev: any) => ({
        ...prev,
        fee_concession: safeConcession.toString(),
        amount_after_concession: afterConcession.toString(),
        amount_pending: (
          afterConcession - (Number(prev.amount_paid) || 0)
        ).toString(),
      }));

      setErrors((prev: any) => ({ ...prev, fee_concession: "" }));
      return;
    }

    // 2️⃣ Handle Amount Paid (LIVE VALIDATION)
    if (name === "amount_paid") {
      const paid = Number(value) || 0;
      const payable = Number(feesFormData.amount_after_concession) || 0;

      if (paid > payable) {
        setErrors((prev: any) => ({
          ...prev,
          amount_paid: "Amount paid cannot exceed payable amount",
        }));
        return; // ❌ stop here, do NOT update state wrongly
      }

      setFeesFormData((prev: any) => ({
        ...prev,
        amount_paid: value,
        amount_pending: (payable - paid).toString(),
      }));

      setErrors((prev: any) => ({ ...prev, amount_paid: "" }));
      return;
    }

    // 3️⃣ Default handler
    setFeesFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev: any) => ({ ...prev, [name]: "" }));
  };

  const onSubmit = () => {
    handleSubmit(feesFormData);
  };

  const validateFeesForm = () => {
    const newErrors: any = {};

    // User
    if (!feesFormData.user_id) {
      newErrors.user_id = "User is required";
    }

    // Fees Slab
    if (!feesFormData.fees_slab) {
      newErrors.fees_slab = "Fees slab is required";
    }

    // Amount Paid
    if (feesFormData.amount_paid === "") {
      newErrors.amount_paid = "Amount paid is required";
    } else if (Number(feesFormData.amount_paid) < 0) {
      newErrors.amount_paid = "Amount paid cannot be negative";
    } else if (
      Number(feesFormData.amount_paid) >
      Number(feesFormData.amount_after_concession)
    ) {
      newErrors.amount_paid = "Amount paid cannot exceed payable amount";
    }

    // Payment Date
    if (!feesFormData.payment_date) {
      newErrors.payment_date = "Payment date is required";
    }

    setErrors(newErrors);

    // return true if valid
    return Object.keys(newErrors).length === 0;
  };

  /* ------------------ EFFECTS ------------------ */
  useEffect(() => {
    if (mode === "update" && selectedFees) {
      setFeesFormData({
        user_id: selectedFees.user_name,
        fees_slab: selectedFees.fees_slab,
        fee_concession: selectedFees.fee_concession,
        amount_after_concession: selectedFees.amount_after_concession,
        amount_paid: selectedFees.amount_paid,
        amount_pending: selectedFees.amount_pending,
        payment_date: selectedFees.payment_date,
        description: selectedFees.description,
      });
    } else {
      setFeesFormData(initialFeesFormState);
    }
  }, [mode, selectedFees]);

  // console.log("Fees form", feesFormData);

  // console.log("Selected fees", selectedFees);

  /* ------------------ UI ------------------ */
  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      {/* ---------- TITLE ---------- */}
      <DialogTitle sx={{ textAlign: "center", fontWeight: "bold" }}>
        {mode === "update" ? "Update Fees Payment" : "Add Fees Payment"}
        <IconButton
          onClick={handleClose}
          sx={{ position: "absolute", right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* ---------- CONTENT ---------- */}
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            select
            // label="Select User"
            label={errors.user_id ? errors.user_id : "Select User"}
            name="user_id"
            size="small"
            fullWidth
            error={Boolean(errors.user_id)}
            value={feesFormData.user_id}
            onChange={handleChange}
            disabled={mode === "update" ? true : false}
          >
            {userData.map((user: any) => (
              <MenuItem key={user.user_id} value={user.name}>
                {user.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            // label="Select Fees Slab"
            label={errors.fees_slab ? errors.fees_slab : "Select Fees Slab"}
            name="fees_slab"
            size="small"
            onChange={handleChange}
            fullWidth
            error={Boolean(errors.fees_slab)}
            value={feesFormData.fees_slab}
            disabled={mode === "update" ? true : false}
          >
            {feesSlab.map((fees_slab: any) => (
              <MenuItem
                key={fees_slab.fees_slab_id}
                value={fees_slab.fees_slab_amt}
              >
                {fees_slab.fees_slab_amt}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            // label="Fees Concession"
            label={
              errors.fee_concession ? errors.fee_concession : "Fees Concession"
            }
            name="fee_concession"
            type="number"
            size="small"
            fullWidth
            onChange={handleChange}
            error={Boolean(errors.fee_concession)}
            value={feesFormData.fee_concession}
            inputProps={{ min: 0, max: Number(feesFormData.fees_slab) || 0 }}
            // disabled={mode === "update" ? true : false}
          />

          <TextField
            label="Amount After Concession"
            name="amount_after_concession"
            size="small"
            fullWidth
            value={feesFormData.amount_after_concession}
            onChange={handleChange}
            // InputProps={{ readOnly: true }}
            disabled={true}
          />

          <TextField
            // label="Amount Paid"
            label={errors.amount_paid ? errors.amount_paid : "Amount Paid"}
            name="amount_paid"
            // type="number"
            size="small"
            fullWidth
            error={Boolean(errors.amount_paid)}
            value={feesFormData.amount_paid}
            inputProps={{ maxLength: 5 }}
            onChange={handleChange}
          />

          {/* 🔒 READ-ONLY (UI CALCULATED) */}
          <TextField
            label="Amount Pending"
            size="small"
            fullWidth
            value={feesFormData.amount_pending}
            // InputProps={{ readOnly: true }}
            disabled={true}
          />

          <TextField
            type="date"
            // label="Payment Date"
            label={errors.payment_date ? errors.payment_date : "Payment Date"}
            name="payment_date"
            size="small"
            fullWidth
            error={Boolean(errors.payment_date)}
            InputLabelProps={{ shrink: true }}
            value={feesFormData.payment_date}
            onChange={handleChange}
            inputProps={{ max: new Date().toISOString().split("T")[0] }}
          />

          <TextField
            label="Description"
            name="description"
            size="small"
            fullWidth
            value={feesFormData.description}
            onChange={handleChange}
          />
        </Stack>
      </DialogContent>

      {/* ---------- ACTIONS ---------- */}
      <DialogActions sx={{ px: 3, pb: 2, justifyContent: "center", gap: 3 }}>
        <Button variant="outlined" onClick={handleClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          sx={{ bgcolor: "#213B4E" }}
          disabled={Boolean(errors.amount_paid)}
          onClick={() => {
            if (!validateFeesForm()) return;
            onSubmit();
          }}
        >
          {mode === "update" ? "Update Payment" : "Add Payment"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
