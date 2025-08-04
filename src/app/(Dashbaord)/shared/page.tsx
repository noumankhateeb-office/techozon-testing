"use client"

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { 
  BriefcaseIcon, 
  UserGroupIcon, 
  UsersIcon, 
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserIcon,
  PhoneIcon,
  CalendarIcon,
  BuildingOfficeIcon
} from "@heroicons/react/24/outline"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface Stats {
  jobs: {
    active: number;
    inactive: number;
    total: number;
  };
  employees: {
    active: number;
    inactive: number;
    total: number;
  };
  applicants: {
    pending: number;
    inReview: number;
    calledForInterview: number;
    approved: number;
    rejected: number;
    total: number;
  };
  departments: {
    active: number;
    inactive: number;
    total: number;
  };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/stats");
        const data = await response.json();
        
        if (!data.success) {
          throw new Error(data.error || "Failed to fetch statistics");
        }
        
        setStats(data.data);
      } catch (error: any) {
        console.error("Error fetching statistics:", error);
        toast.error(error.message || "Failed to fetch statistics");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 space-y-8 p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-2">Loading statistics...</p>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-blue-500"></div>
        </div>
      </div>
    );
  }

  const mainStats = [
    {
      name: "Total Jobs",
      value: stats?.jobs.total || 0,
      active: stats?.jobs.active || 0,
      inactive: stats?.jobs.inactive || 0,
      icon: BriefcaseIcon,
      activeLabel: "Active",
      inactiveLabel: "Inactive",
    },
    {
      name: "Total Employees",
      value: stats?.employees.total || 0,
      active: stats?.employees.active || 0,
      inactive: stats?.employees.inactive || 0,
      icon: UsersIcon,
      activeLabel: "Active",
      inactiveLabel: "Inactive",
    },
    {
      name: "Total Applicants",
      value: stats?.applicants.total || 0,
      active: stats?.applicants.approved || 0,
      inactive: stats?.applicants.rejected || 0,
      icon: UserGroupIcon,
      activeLabel: "Approved",
      inactiveLabel: "Rejected",
    },
    {
      name: "Departments",
      value: stats?.departments.total || 0,
      active: stats?.departments.active || 0,
      inactive: stats?.departments.inactive || 0,
      icon: BuildingOfficeIcon,
      activeLabel: "Active",
      inactiveLabel: "Inactive",
    }
  ];
  

  const applicantStats = [
    {
      name: "Pending Review",
      value: stats?.applicants.pending || 0,
      icon: ClockIcon,
      color: "text-yellow-600",
    },
    {
      name: "In Review",
      value: stats?.applicants.inReview || 0,
      icon: UserIcon,
      color: "text-blue-600",
    },
    {
      name: "Interview Called",
      value: stats?.applicants.calledForInterview || 0,
      icon: PhoneIcon,
      color: "text-purple-600",
    },
    {
      name: "Approved",
      value: stats?.applicants.approved || 0,
      icon: CheckCircleIcon,
      color: "text-green-600",
    },
    {
      name: "Rejected",
      value: stats?.applicants.rejected || 0,
      icon: XCircleIcon,
      color: "text-red-600",
    },
  ];

  return (
    <div className="flex-1 space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Overview of your recruitment metrics and activities
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mainStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.name} className="hover:shadow-lg transition-all duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.name}
                </CardTitle>
                <Icon className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-green-600">Active: {stat.active}</span>
                  <span className="text-red-600">Inactive: {stat.inactive}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="col-span-full">
        <CardHeader>
          <CardTitle>Applicant Status Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            {applicantStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.name} className="flex items-center gap-3 p-4 rounded-lg border">
                  <Icon className={cn("h-8 w-8", stat.color)} />
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.name}</p>
                    <p className="text-2xl font-semibold">{stat.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}