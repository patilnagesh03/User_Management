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
  usersData: any[];
  setMode: (mode: "add" | "update") => void;
  setOpen: (open: boolean) => void;
  selectedUser: any;
  selectedIds: number[];
  setSelectedUser: (user: any) => void;
  setSelectedIds: (user: any) => void;
  openConfirm: boolean;
  setOpenConfirm: (open: boolean) => void;
  fetchUserData: () => void;
  handleRowClick: () => void;
  showSnackbar: (message: string, severity: string) => void;
};

export default function DataTable({
  setMode,
  setOpen,
  usersData,
  openConfirm,
  setSelectedUser,
  setOpenConfirm,
  fetchUserData,
  selectedIds,
  setSelectedIds,
  showSnackbar,
}: Props) {
  // const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const columns: GridColDef[] = [
    {
      field: "user_id",
      headerName: "User ID",
      flex: 0.6,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "name",
      headerName: "Name",
      flex: 1.3,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "role",
      headerName: "Role",
      flex: 0.9,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "dob",
      headerName: "DOB",
      flex: 0.9,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "contact",
      headerName: "Contact",
      flex: 0.9,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1.7,
      headerAlign: "center",
      align: "center",
    },
  ];

  // ✅ Proper rows mapping
  // const rows = usersData.map((user) => ({
  //   // id: user.user_id, // REQUIRED by DataGrid
  //   user_id: user.user_id,
  //   name: user.name,
  //   dob: user.dob,
  //   // role: user.role_name,
  //   contact: user.contact,
  //   email: user.email_id,
  // }));

  const rows = usersData
    .filter((user) => user && user.user_id != null)
    .map((user) => ({
      user_id: String(user.user_id), // 🔑 force stable ID
      name: user.name ?? "",
      dob: user.dob ?? "",
      role: user.role_name,
      contact: user.contact ?? "",
      email: user.email_id ?? "",
    }));

  const paginationModel = { page: 0, pageSize: 9 };

  const handleDeleteUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/users/deleteUser", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_ids: selectedIds,
        }),
      });
      if (!res.ok) {
        // throw new Error("Network response was not ok");
        showSnackbar(
          "Please delete the related records first, then try again.",
          "error"
        );
        setOpenConfirm(false);
        return;
      }
      setOpenConfirm(false);
      setSelectedIds([]);
      fetchUserData(); // refresh table
      showSnackbar("User(s) deleted successfully", "success");
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  return (
    <Paper sx={{ width: "100%" }}>
      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={(rows) => rows.user_id}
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
          // console.log("Clicked row:", params.row.user_id);
          // console.log("PARAMS ROW", params.row);
          setSelectedUser(params.row);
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
            backgroundColor: "#f5f5f5",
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
            Are you sure you want to delete the selected user(s)?
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setOpenConfirm(false)}>Cancel</Button>

            <Button
              color="error"
              variant="outlined"
              onClick={handleDeleteUsers}
            >
              OK
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Paper>
  );
}
