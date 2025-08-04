"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Department {
  id: string;
  name: string;
  description: string;
  location: string;
  isActive: boolean;
  budget?: string;
  headCount?: string;
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await fetch("/api/departments");
      const result = await res.json();
      if (result.success) {
        setDepartments(result.data);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Error fetching departments:", error);
      toast.error(error.message || "Failed to fetch departments");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (dept: Department) => {
    setSelectedDepartment(dept);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (dept: Department) => {
    setSelectedDepartment(dept);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (dept: Department) => {
    setSelectedDepartment(dept);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedDepartment) return;

    try {
      const res = await fetch(`/api/departments/${selectedDepartment.id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Department deleted successfully");
        setDepartments((prev) =>
          prev.filter((dept) => dept.id !== selectedDepartment.id)
        );
        setIsDeleteDialogOpen(false);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Delete failed:", error);
      toast.error(error.message || "Failed to delete department");
    }
  };

  const proceedToEdit = () => {
    if (selectedDepartment) {
      router.push(`/staff/departments/form?id=${selectedDepartment.id}`);
    }
  };


  const truncateDescription = (description: string) => {
    const words = description.split(' ');
    if (words.length > 12) {
      return words.slice(0, 12).join(' ') + '...';
    }
    return description;
  };
  const ActionButtons = ({ dept }: { dept: Department }) => (
    <div className="flex gap-2">
      <button onClick={() => handleView(dept)} title="View" className="text-primary">
        <Eye size={16} />
      </button>
      <button onClick={() => handleEdit(dept)} title="Edit" className="text-green-500">
        <Pencil size={16} />
      </button>
      <button
        onClick={() => handleDelete(dept)}
        title="Delete"
        className="text-destructive"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen text-muted-foreground">
        Loading...
      </div>
    );

  return (
    <>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
          <h1 className="text-2xl font-bold">Departments</h1>
          <button
            onClick={() => router.push("/staff/departments/form")}
            className="w-full sm:w-auto px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            + Add Department
          </button>
        </div>

        {/* Mobile View - Cards */}
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {departments.map((department) => (
            <Card key={department.id} className="bg-card">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold">{department.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{department.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-muted-foreground block">
                      Budget: PKR {department.budget}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {truncateDescription(department.description)}
                </p>
                <div className="flex justify-end">
                  <ActionButtons dept={department} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Desktop View - Responsive Table */}
        <div className="hidden md:block border rounded-md overflow-hidden">
          <table className="w-full divide-y divide-border bg-card">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium w-1/5">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium w-2/5">Description</th>
                <th className="px-4 py-3 text-left text-sm font-medium w-1/5">Location</th>
                <th className="px-4 py-3 text-left text-sm font-medium w-1/5">Budget</th>
                <th className="px-4 py-3 text-left text-sm font-medium w-1/5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {departments.map((department) => (
                <tr key={department.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3 text-sm break-words">{department.name}</td>
                  <td className="px-4 py-3 text-sm break-words text-muted-foreground">
                    {truncateDescription(department.description)}
                  </td>
                  <td className="px-4 py-3 text-sm break-words">{department.location}</td>
                  <td className="px-4 py-3 text-sm break-words">PKR {department.budget}</td>
                  <td className="px-4 py-3 text-sm">
                    <ActionButtons dept={department} />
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
            <DialogTitle>Department Details</DialogTitle>
          </DialogHeader>
          {selectedDepartment && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Name</h4>
                <p className="text-sm text-muted-foreground">{selectedDepartment.name}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Description</h4>
                <p className="text-sm text-muted-foreground max-h-[250px] overflow-y-auto pr-2">
                  {selectedDepartment.description}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Location</h4>
                <p className="text-sm text-muted-foreground">{selectedDepartment.location}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Status</h4>
                <p
                  className={`text-sm ${
                    selectedDepartment.isActive ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {selectedDepartment.isActive ? "Active" : "Inactive"}
                </p>
              </div>
              {selectedDepartment.budget && (
                <div>
                  <h4 className="text-sm font-medium mb-1">Budget</h4>
                  <p className="text-sm text-muted-foreground">
                    PKR {selectedDepartment.budget}
                  </p>
                </div>
              )}
              {selectedDepartment.headCount && (
                <div>
                  <h4 className="text-sm font-medium mb-1">Head Count</h4>
                  <p className="text-sm text-muted-foreground">{selectedDepartment.headCount}</p>
                </div>
              )}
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
            <DialogTitle>Edit Department</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to edit this department?
            </p>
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
            <AlertDialogTitle>Delete Department</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this department? This action cannot be undone.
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
