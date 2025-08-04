"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  startDate: { seconds: number; nanoseconds: number };
  status: "Active" | "Inactive";
}

// Helper function to format Firestore timestamp
const formatDate = (timestamp: { seconds: number; nanoseconds: number }) => {
  if (!timestamp?.seconds) return "N/A";
  return new Date(timestamp.seconds * 1000).toLocaleDateString();
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/employees");
      const result = await res.json();
      if (result.success) {
        setEmployees(result.data);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Error fetching employees:", error);
      toast.error(error.message || "Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedEmployee) return;
    
    try {
      const res = await fetch(`/api/employees/${selectedEmployee.id}`, { method: "DELETE" });
      const result = await res.json();
      if (result.success) {
        toast.success("Employee deleted successfully");
        setEmployees(employees.filter((emp) => emp.id !== selectedEmployee.id));
        setIsDeleteDialogOpen(false);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Delete failed:", error);
      toast.error(error.message || "Failed to delete employee");
    }
  };

  const proceedToEdit = () => {
    if (selectedEmployee) {
      router.push(`/staff/employee/form?id=${selectedEmployee.id}`);
    }
  };

  const ActionButtons = ({ employee }: { employee: Employee }) => (
    <div className="flex gap-2">
      <button onClick={() => handleView(employee)} title="View" className="text-primary">
        <Eye size={16} />
      </button>
      <button onClick={() => handleEdit(employee)} title="Edit" className="text-green-500">
        <Pencil size={16} />
      </button>
      <button onClick={() => handleDelete(employee)} title="Delete" className="text-destructive">
        <Trash2 size={16} />
      </button>
    </div>
  );

  if (loading) return <div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading...</div>;

  return (
    <>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
          <h1 className="text-2xl font-bold">Employees</h1>
          <Button onClick={() => router.push("/staff/employee/form")} className="w-full sm:w-auto">
            + Add Employee
          </Button>
        </div>

        {/* Mobile View - Cards */}
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {employees.map((employee) => (
            <Card key={employee.id} className="bg-card">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold">{employee.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{employee.email}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    employee.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}>
                    {employee.status}
                  </span>
                </div>
                <div className="text-sm space-y-2 text-muted-foreground mb-4">
                  <p>Department: {employee.department}</p>
                  <p>Position: {employee.position}</p>
                  <p>Start Date: {formatDate(employee.startDate)}</p>
                </div>
                <div className="flex justify-end">
                  <ActionButtons employee={employee} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block border rounded-md overflow-hidden">
          <table className="w-full divide-y divide-border bg-card">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Department</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Position</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Start Date</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {employees.map((employee) => (
                <tr key={employee.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3 text-sm break-words">{employee.name}</td>
                  <td className="px-4 py-3 text-sm break-words">{employee.email}</td>
                  <td className="px-4 py-3 text-sm break-words">{employee.department}</td>
                  <td className="px-4 py-3 text-sm break-words">{employee.position}</td>
                  <td className="px-4 py-3 text-sm break-words">{formatDate(employee.startDate)}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      employee.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                      {employee.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <ActionButtons employee={employee} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Employee Details</DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Name</h4>
                <p className="text-sm text-muted-foreground">{selectedEmployee.name}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Email</h4>
                <p className="text-sm text-muted-foreground">{selectedEmployee.email}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Phone</h4>
                <p className="text-sm text-muted-foreground">{selectedEmployee.phone}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Department</h4>
                <p className="text-sm text-muted-foreground">{selectedEmployee.department}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Position</h4>
                <p className="text-sm text-muted-foreground">{selectedEmployee.position}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Start Date</h4>
                <p className="text-sm text-muted-foreground">{formatDate(selectedEmployee.startDate)}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Status</h4>
                <p className={`text-sm ${selectedEmployee.status === "Active" ? "text-green-400" : "text-red-400"}`}>
                  {selectedEmployee.status}
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogDescription>
              Are you sure you want to edit this employee?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={proceedToEdit}>Continue to Edit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Employee</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this employee? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
