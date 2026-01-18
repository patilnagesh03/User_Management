"use client";

import { DataGrid, GridColDef } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";

type Props = {
  setMode: (mode: "add" | "update") => void;
  selectedFees: any;
  feesData: any;
  setOpen: any;
  openConfirm: any;
  setOpenConfirm: any;
  selectedIds: number[];
  setSelectedFees: (user: any) => void;
  setSelectedIds: (user: any) => void;
  fetchFeesPaymentData: (user: any) => void;
  showSnackbar: (message: string, severity: string) => void;
};

interface FeesRow {
  id: number;
  feesSlab: number;
  feesConcession: number;
  afterConcession: number;
  amountPaid: number;
  amountPending: number;
  paymentDate: string;
  description: string;
}
export default function FeesTable({
  setMode,
  setSelectedFees,
  setOpen,
  feesData,
  selectedIds,
  setSelectedIds,
  fetchFeesPaymentData,
  showSnackbar,
  openConfirm,
  setOpenConfirm,
}: Props) {
  const columns: GridColDef[] = [
    {
      field: "fee_payment_id",
      headerName: "Payment Id",
      width: 130,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "user_name",
      headerName: "User Name",
      width: 130,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "fees_slab",
      headerName: "Fees Slab",
      width: 130,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "fee_concession",
      headerName: "Fee Concession",
      width: 150,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "amount_after_concession",
      headerName: "Amt After Con.",
      width: 180,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "amount_paid",
      headerName: "Amt Paid",
      width: 130,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "amount_pending",
      headerName: "Amt Pending",
      width: 130,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "payment_date",
      headerName: "Payment Date",
      width: 140,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "description",
      headerName: "Description",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
  ];

  const feesRows = feesData
    .filter((fee) => fee && fee.fee_payment_id != null)
    .map((fee) => ({
      fee_payment_id: String(fee.fee_payment_id), // 🔑 force stable ID
      user_name: fee.user_name ?? "",
      fees_slab: fee.fees_slab ?? "",
      fee_concession: fee.fee_concession ?? "",
      amount_after_concession: fee.amount_after_concession ?? "",
      amount_paid: fee.amount_paid ?? "",
      amount_pending: fee.amount_pending ?? "",
      payment_date: fee.payment_date ?? "",
      description: fee.description ?? "",
    }));

  // console.log("Fees Data", feesData);
  const handleDeleteFees = async () => {
    try {
      await fetch("http://localhost:5000/fees/deleteFeesData", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fees_ids: selectedIds,
        }),
      });

      setOpenConfirm(false);
      setSelectedIds([]);
      fetchFeesPaymentData(); // refresh table
      showSnackbar("Fee(s) data deleted successfully", "success");
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const paginationModel = { page: 0, pageSize: 9 };
  return (
    <Paper sx={{ width: "100%", overflowX: "auto" }}>
      <DataGrid
        rows={feesRows}
        columns={columns}
        getRowId={(feesData) => feesData.fee_payment_id}
        checkboxSelection
        slots={{
          columnSortedAscendingIcon: ArrowUpwardIcon as any,
          columnSortedDescendingIcon: ArrowDownwardIcon as any,
          columnUnsortedIcon: UnfoldMoreIcon as any,
        }}
        disableRowSelectionOnClick
        initialState={{
          pagination: { paginationModel },
        }}
        onRowSelectionModelChange={(selectionModel) => {
          setSelectedIds(Array.from(selectionModel.ids) as number[]);
        }}
        pageSizeOptions={[9, 10, 15, 20]}
        onRowClick={(params) => {
          // console.log("PARAMS ROW", params.row);
          setSelectedFees(params.row);
          setMode("update");
          setOpen(true);
        }}
        sx={{
          border: "none",
          "& .MuiDataGrid-columnHeaders": {
            fontWeight: "bold",
            fontSize: "1.1rem",
          },

          /* 🔥 HEADER CHECKBOX – checked & indeterminate state */
          "& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root.Mui-checked": {
            color: "#213B4E",
          },
          "& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root.MuiCheckbox-indeterminate":
            {
              color: "#213B4E",
            },

          "& .MuiDataGrid-row": {
            fontSize: "0.9725rem",
          },

          /* 🔥 HEADER SORT ICON */
          "& .MuiDataGrid-sortIcon": {
            color: "#213B4E",
            fontSize: "1.3rem",
          },

          /* 🔥 ROW STYLING */
          "& .MuiDataGrid-row:nth-of-type(odd)": {
            backgroundColor: "#f5f5f5ff",
          },

          "& .MuiDataGrid-row:hover": {
            backgroundColor: "#e8f1ff !important",
            cursor: "pointer",
          },

          "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": {
            outline: "none",
          },

          /* 🔥 FOOTER */
          "& .MuiDataGrid-footerContainer": {
            backgroundColor: "#163a5f",
            color: "#ffffff",
          },

          "& .MuiTablePagination-root, & .MuiTablePagination-selectIcon": {
            color: "#ffffff",
          },
        }}
      />
      {/* Open Dialog box for confirmation */}
      {openConfirm && (
        <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
          <DialogTitle>Confirm Deletion</DialogTitle>

          <DialogContent>
            Are you sure you want to delete the selected fee(s) data?
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setOpenConfirm(false)}>Cancel</Button>

            <Button color="error" variant="outlined" onClick={handleDeleteFees}>
              OK
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Paper>
  );
}
