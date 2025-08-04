"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";

// Employee schema
const employeeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  department: z.string().min(1, "Department is required"),
  position: z.string().min(1, "Position is required"),
  startDate: z.string().min(1, "Start date is required"),
  status: z.enum(["Active", "Inactive"]),
});

type Employee = z.infer<typeof employeeSchema>;

export default function EmployeeFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get("id");
  const isEditing = !!employeeId;

  const form = useForm<Employee>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      department: "",
      position: "",
      startDate: new Date().toISOString().split("T")[0],
      status: "Active",
    },
  });

  useEffect(() => {
    if (employeeId) {
      const fetchEmployee = async () => {
        try {
          const res = await fetch(`/api/employees/${employeeId}`);
          const result = await res.json();

          if (result.success) {
            const employee = result.data;
            Object.keys(employee).forEach((key) => {
              if (key !== "id") {
                form.setValue(key as keyof Employee, employee[key]);
              }
            });
          } else {
            throw new Error(result.error);
          }
        } catch (error: any) {
          toast.error(error.message || "Failed to fetch employee details");
          router.push("/staff/employee");
        }
      };

      fetchEmployee();
    }
  }, [employeeId, form, router]);

  const onSubmit = async (data: Employee) => {
    try {
      const url = employeeId
        ? `/api/employees/${employeeId}`
        : `/api/employees`;
      const method = employeeId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (result.success) {
        toast.success(
          isEditing ? "Employee updated successfully" : "Employee created successfully"
        );
        router.push("/staff/employee");
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      toast.error(error.message || "Something went wrong");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Employee" : "Add New Employee"}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4">
                    <FormLabel className="w-1/4 text-right">
                      Name <span className="text-destructive">*</span>
                    </FormLabel>
                    <div className="w-3/4">
                      <FormControl>
                        <Input placeholder="Enter employee name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4">
                    <FormLabel className="w-1/4 text-right">
                      Email <span className="text-destructive">*</span>
                    </FormLabel>
                    <div className="w-3/4">
                      <FormControl>
                        <Input type="email" placeholder="Enter email address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              {/* Phone */}
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4">
                    <FormLabel className="w-1/4 text-right">
                      Phone <span className="text-destructive">*</span>
                    </FormLabel>
                    <div className="w-3/4">
                      <FormControl>
                        <Input placeholder="Enter phone number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              {/* Department */}
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4">
                    <FormLabel className="w-1/4 text-right">
                      Department <span className="text-destructive">*</span>
                    </FormLabel>
                    <div className="w-3/4">
                      <FormControl>
                        <Input placeholder="Enter department" {...field} />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              {/* Position */}
              <FormField
                control={form.control}
                name="position"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4">
                    <FormLabel className="w-1/4 text-right">
                      Position <span className="text-destructive">*</span>
                    </FormLabel>
                    <div className="w-3/4">
                      <FormControl>
                        <Input placeholder="Enter position" {...field} />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              {/* Start Date */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4">
                    <FormLabel className="w-1/4 text-right">
                      Start Date <span className="text-destructive">*</span>
                    </FormLabel>
                    <div className="w-3/4">
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4">
                    <FormLabel className="w-1/4 text-right">
                      Status <span className="text-destructive">*</span>
                    </FormLabel>
                    <div className="w-3/4">
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              {/* Buttons */}
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/staff/employee")}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {isEditing ? "Update Employee" : "Add Employee"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
