"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface Job {
  id: string;
  jobTitle: string;
  jobCategory: string;
  jobDescription: string;
  designation: string;
  location: string;
  positionType: "Full-time" | "Part-time" | "Internship" | "Contract";
  projectDuration: number;
  durationUnit: "Days" | "Months" | "Years";
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/job-postings");
      const result = await res.json();
      if (result.success) {
        setJobs(result.data);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Error fetching jobs:", error);
      toast.error(error.message || "Failed to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (job: Job) => {
    setSelectedJob(job);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (job: Job) => {
    setSelectedJob(job);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (job: Job) => {
    setSelectedJob(job);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedJob) return;
    
    try {
      const res = await fetch(`/api/job-postings/${selectedJob.id}`, { method: "DELETE" });
      const result = await res.json();
      if (result.success) {
        toast.success("Job deleted successfully");
        setJobs(jobs.filter((job) => job.id !== selectedJob.id));
        setIsDeleteDialogOpen(false);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Delete failed:", error);
      toast.error(error.message || "Failed to delete job");
    }
  };

  const proceedToEdit = () => {
    if (selectedJob) {
      router.push(`/staff/jobs/form?id=${selectedJob.id}`);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading...</div>;

  const ActionButtons = ({ job }: { job: Job }) => (
    <div className="flex gap-2">
      <button
        onClick={() => handleView(job)}
        title="View"
        className="text-primary"
      >
        <Eye size={16} />
      </button>
      <button
        onClick={() => handleEdit(job)}
        title="Edit"
        className="text-green-500"
      >
        <Pencil size={16} />
      </button>
      <button
        onClick={() => handleDelete(job)}
        title="Delete"
        className="text-destructive"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  return (
    <>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
          <h1 className="text-2xl font-bold">Jobs</h1>
          <button
            onClick={() => router.push("/staff/jobs/form")}
            className="w-full sm:w-auto px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            + Add Job
          </button>
        </div>

        {/* Mobile View - Cards */}
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {jobs.map((job) => (
            <Card key={job.id} className="bg-card">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold">{job.jobTitle}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{job.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-muted-foreground block">
                      {job.positionType}
                    </span>
                    <span className="text-sm text-muted-foreground block mt-1">
                      {job.projectDuration} {job.durationUnit}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{job.jobDescription}</p>
                <div className="flex justify-end">
                  <ActionButtons job={job} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden md:block overflow-hidden rounded-md border">
          <div className="overflow-x-auto">
            <table className="w-full divide-y divide-border">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">Title</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Category</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Description</th>
                  
                  <th className="px-4 py-3 text-left text-sm font-medium">Position Type</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Duration</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-3 text-sm">{job.jobTitle}</td>
                    <td className="px-4 py-3 text-sm">{job.jobCategory}</td>
                    <td className="px-4 py-3 text-sm max-w-[200px]">
                      <p className="line-clamp-2 text-muted-foreground">{job.jobDescription}</p>
                    </td>
            
                    <td className="px-4 py-3 text-sm">{job.positionType}</td>
                    <td className="px-4 py-3 text-sm">{job.projectDuration} {job.durationUnit}</td>
                    <td className="px-4 py-3 text-sm">
                      <ActionButtons job={job} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Job Details</DialogTitle>
          </DialogHeader>
          {selectedJob && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Title</h4>
                <p className="text-sm text-muted-foreground">{selectedJob.jobTitle}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Category</h4>
                <p className="text-sm text-muted-foreground">{selectedJob.jobCategory}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Description</h4>
                <p className="text-sm text-muted-foreground max-h-[200px] overflow-y-auto pr-2">{selectedJob.jobDescription}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Designation</h4>
                <p className="text-sm text-muted-foreground">{selectedJob.designation}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Location</h4>
                <p className="text-sm text-muted-foreground">{selectedJob.location}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Position Type</h4>
                <p className="text-sm text-muted-foreground">{selectedJob.positionType}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Project Duration</h4>
                <div className="flex">
                  <p className="text-sm text-muted-foreground w-[6rem]">{selectedJob.projectDuration}</p>
                  <p className="text-sm text-muted-foreground w-[6rem]">{selectedJob.durationUnit}</p>
                </div>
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
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit Job</DialogTitle>
            <DialogDescription>
              Are you sure you want to edit this job?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={proceedToEdit}>
              Continue to Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Job</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this job? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
