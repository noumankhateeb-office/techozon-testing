"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Share2, Phone, Mail, Eye, Check, X, Download, FileText } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";

interface Applicant {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  position: string;
  status: "Pending" | "In Review" | "Called For Interview" | "Approved" | "Rejected";
  createdAt: Date;
  address?: string;
  experience?: string;
  education?: string;
  skills?: string[];
  cv?: string;
  expectedSalary?: string;
  interest?: string;
  lastEmailSentAt?: Date;
  updatedAt?: Date;
  actions?: string;
}

export default function ApplicantsPage() {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApplicants = useCallback(async () => {
    try {
      const response = await fetch("/api/applicants");
      const data = await response.json();

      const formattedData: Applicant[] = data.map((d: any) => ({
        id: d.id,
        fullName: d.fullName || "No name",
        email: d.email,
        phoneNumber: d.phoneNumber || "N/A",
        position: d.position,
        status: d.status || "Pending",
        createdAt: d.createdAt?.toDate?.() || new Date(),
        address: d.address,
        experience: d.experience,
        education: d.education,
        skills: d.skills?.split(",").map((s: string) => s.trim()) || [],
        cv: d.cv,
        expectedSalary: d.expectedSalary,
        interest: d.interest,
        lastEmailSentAt: d.lastEmailSentAt?.toDate?.(),
        updatedAt: d.updatedAt?.toDate?.(),
        actions: d.actions,
      }));

      setApplicants(formattedData);
    } catch (error) {
      console.error("Error fetching applicants:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleStatusChange = async (id: string, newStatus: Applicant["status"]) => {
    try {
      const response = await fetch(`/api/applicants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to update status");
      }

      setApplicants((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
      );

      toast.success("Status updated successfully");
    } catch (error: any) {
      console.error("Failed to update status", error);
      toast.error(error.message || "Failed to update status");
      
      // Refresh the applicants list to ensure UI is in sync with server
      fetchApplicants();
    }
  };

  const handleShare = async (applicant: Applicant) => {
    try {
      if (!applicant.cv) {
        toast.error('No CV uploaded for this applicant');
        return;
      }

      const shareData = {
        title: `CV: ${applicant.fullName}`,
        text: `${applicant.fullName}'s CV for ${applicant.position} position`,
        url: applicant.cv
      };

      if (navigator.share) {
        await navigator.share(shareData);
        toast.success('CV shared successfully');
      } else {
        // Fallback for browsers that don't support Web Share API
        await navigator.clipboard.writeText(applicant.cv);
        toast.success('CV link copied to clipboard');
      }
    } catch (error) {
      console.error('Error sharing CV:', error);
      toast.error('Failed to share CV. Please try again.');
    }
  };

  const getStatusColor = (status: Applicant["status"]) => {
    const colors: Record<Applicant["status"], string> = {
      Pending: "bg-yellow-100 text-yellow-700",
      "In Review": "bg-blue-100 text-blue-700",
      "Called For Interview": "bg-purple-100 text-purple-700",
      Approved: "bg-green-100 text-green-700",
      Rejected: "bg-red-100 text-red-700",
    };
    return colors[status] || "bg-gray-100 text-gray-700";
  };

  const downloadCV = async (applicant: Applicant) => {
    try {
      if (!applicant.cv) {
        toast.error('No CV uploaded for this applicant');
        return;
      }

      // Create a temporary link to download the file
      const a = document.createElement('a');
      a.href = applicant.cv;
      a.target = '_blank'; // Open in new tab if it's a viewable file (like PDF)
      a.download = `${applicant.fullName.replace(/\s+/g, '_')}_CV`; // The browser will append the correct file extension
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success('CV download started');
    } catch (error) {
      console.error('Error downloading CV:', error);
      toast.error('Failed to download CV. Please try again.');
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-4">Job Applicants</h1>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-blue-500"></div>
        </div>
      ) : applicants.length === 0 ? (
        <div className="bg-white p-8 text-center rounded-md shadow">
          <h2 className="text-lg font-semibold text-gray-700">No applicants found</h2>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md shadow border">
          <table className="min-w-full divide-y divide-gray-200 bg-white">
            <thead className="bg-gray-50">
              <tr>
                {["Name", "Position", "Status", "Actions"].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applicants.map((applicant) => {
                const {
                  id,
                  fullName,
                  email,
                  phoneNumber,
                  position,
                  status,
                  cv,
                  createdAt,
                  lastEmailSentAt,
                  updatedAt,
                  experience,
                  education,
                  interest,
                  skills = [],
                  expectedSalary,
                } = applicant;

                return (
                  <tr key={id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{fullName}</div>
                      <div className="text-sm text-gray-500">{email}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{position}</td>
                    <td className="px-6 py-4">
                      <select
                        value={status}
                        onChange={(e) => handleStatusChange(id, e.target.value as Applicant["status"])}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border-0 cursor-pointer ${getStatusColor(status)}`}
                      >
                        {["Pending", "In Review", "Called For Interview", "Approved", "Rejected"].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <TooltipProvider>
                          {/* View CV */}
                          <Dialog>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="icon" className="h-8 w-8">
                                    <FileText className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                              </TooltipTrigger>
                              <TooltipContent>View CV</TooltipContent>
                            </Tooltip>
                            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>CV - {fullName}</DialogTitle>
                              </DialogHeader>
                              {cv ? (
                                <>
                                  <iframe src={cv} className="w-full h-[60vh] border rounded-lg" />
                                  <div className="flex justify-end">
                                    <Button
                                      onClick={() => downloadCV(applicant)}
                                      variant="outline"
                                      size="sm"
                                      className="flex items-center gap-2"
                                    >
                                      <Download className="h-4 w-4" />
                                      Download CV
                                    </Button>
                                  </div>
                                </>
                              ) : (
                                <div className="text-center py-8 text-gray-500">
                                  No CV uploaded for this applicant
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>

                          {/* Call */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => window.open(`tel:${phoneNumber}`)}
                                className="h-8 w-8"
                              >
                                <Phone className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Call</TooltipContent>
                          </Tooltip>

                          {/* Email */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => window.open(`mailto:${email}`)}
                                className="h-8 w-8"
                              >
                                <Mail className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Email</TooltipContent>
                          </Tooltip>

                          {/* View Details */}
                          <Dialog>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="icon" className="h-8 w-8">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                              </TooltipTrigger>
                              <TooltipContent>View Details</TooltipContent>
                            </Tooltip>
                            <DialogContent className="max-w-3xl">
                              <DialogHeader>
                                <DialogTitle>Applicant Details</DialogTitle>
                              </DialogHeader>
                              <div className="grid gap-6 py-4">
                                {/* Info grid */}
                                <div className="grid grid-cols-2 gap-4">
                                  {[
                                    ["Full Name", fullName],
                                    ["Email", email],
                                    ["Phone Number", phoneNumber],
                                    ["Position", position],
                                    ["Expected Salary", expectedSalary || "Not specified"],
                                    ["Status", <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(status)}`}>{status}</span>],
                                  ].map(([label, value], idx) => (
                                    <div key={idx} className="space-y-2">
                                      <h4 className="font-medium text-sm">{label}</h4>
                                      <p className="text-gray-600">{value}</p>
                                    </div>
                                  ))}
                                </div>

                                {experience && (
                                  <div className="space-y-2">
                                    <h4 className="font-medium text-sm">Experience</h4>
                                    <p className="text-gray-600 whitespace-pre-line">{experience}</p>
                                  </div>
                                )}
                                {education && (
                                  <div className="space-y-2">
                                    <h4 className="font-medium text-sm">Education</h4>
                                    <p className="text-gray-600">{education}</p>
                                  </div>
                                )}
                                {interest && (
                                  <div className="space-y-2">
                                    <h4 className="font-medium text-sm">Interests</h4>
                                    <p className="text-gray-600">{interest}</p>
                                  </div>
                                )}
                                {skills.length > 0 && (
                                  <div className="space-y-2">
                                    <h4 className="font-medium text-sm">Skills</h4>
                                    <div className="flex flex-wrap gap-2">
                                      {skills.map((skill, i) => (
                                        <span key={i} className="px-2 py-1 bg-gray-100 rounded-md text-sm text-gray-600">
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div className="space-y-2">
                                  <h4 className="font-medium text-sm">Application Timeline</h4>
                                  <div className="text-sm text-gray-600 space-y-1">
                                    <p>Applied: {createdAt.toLocaleString()}</p>
                                    {lastEmailSentAt && <p>Last Email Sent: {lastEmailSentAt.toLocaleString()}</p>}
                                    {updatedAt && <p>Last Updated: {updatedAt.toLocaleString()}</p>}
                                  </div>
                                </div>

                                <div className="flex justify-end pt-4">
                                  <Button
                                    onClick={() => downloadCV(applicant)}
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8"
                                  >
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>

                          {/* Approve */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                onClick={() => handleStatusChange(id, "Approved")}
                                size="icon"
                                className="h-8 w-8"
                                disabled={status === "Approved"}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Accept</TooltipContent>
                          </Tooltip>

                          {/* Reject */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                onClick={() => handleStatusChange(id, "Rejected")}
                                variant="destructive"
                                size="icon"
                                className="h-8 w-8"
                                disabled={status === "Rejected"}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Reject</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
