import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

interface Job {
  id: string;
  status: "Active" | "Inactive";
  [key: string]: any;
}

interface Employee {
  id: string;
  status: "Active" | "Inactive";
  [key: string]: any;
}

interface Applicant {
  id: string;
  status: "Pending" | "In Review" | "Called For Interview" | "Approved" | "Rejected";
  [key: string]: any;
}

interface Department {
  id: string;
  status: "Active" | "Inactive";
  [key: string]: any;
}

export async function GET() {
  try {
    // Fetch jobs statistics
    const jobsSnapshot = await getDocs(collection(db, "jobPostings"));
    const jobs = jobsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Job[];
    const activeJobs = jobs.filter(job => job.status === "Active").length;
    const inactiveJobs = jobs.filter(job => job.status === "Inactive").length;
    const totalJobs = jobs.length;

    // Fetch employees statistics
    const employeesSnapshot = await getDocs(collection(db, "Employees"));
    const employees = employeesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Employee[];
    const activeEmployees = employees.filter(emp => emp.status === "Active").length;
    const inactiveEmployees = employees.filter(emp => emp.status === "Inactive").length;
    const totalEmployees = employees.length;

    // Fetch applicants statistics
    const applicantsSnapshot = await getDocs(collection(db, "JobApplicants"));
    const applicants = applicantsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Applicant[];
    const applicantStats = {
      pending: applicants.filter(app => app.status === "Pending").length,
      inReview: applicants.filter(app => app.status === "In Review").length,
      calledForInterview: applicants.filter(app => app.status === "Called For Interview").length,
      approved: applicants.filter(app => app.status === "Approved").length,
      rejected: applicants.filter(app => app.status === "Rejected").length,
      total: applicants.length
    };

    // Fetch departments statistics
    const departmentsSnapshot = await getDocs(collection(db, "Departments"));
    const departments = departmentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Department[];
    const activeDepartments = departments.filter(dept => dept.status === "Active").length;
    const inactiveDepartments = departments.filter(dept => dept.status === "Inactive").length;
    const totalDepartments = departments.length;

    // Log the data for debugging
    console.log("Jobs data:", {
      total: totalJobs,
      active: activeJobs,
      inactive: inactiveJobs,
      raw: jobs.map(j => ({ id: j.id, status: j.status }))
    });

    return NextResponse.json({
      success: true,
      data: {
        jobs: {
          active: activeJobs,
          inactive: inactiveJobs,
          total: totalJobs
        },
        employees: {
          active: activeEmployees,
          inactive: inactiveEmployees,
          total: totalEmployees
        },
        applicants: applicantStats,
        departments: {
          active: activeDepartments,
          inactive: inactiveDepartments,
          total: totalDepartments
        }
      }
    });
  } catch (error: any) {
    console.error("Error fetching statistics:", error);
    return NextResponse.json({
      success: false,
      error: "Failed to fetch statistics",
      details: error.message
    }, { status: 500 });
  }
} 