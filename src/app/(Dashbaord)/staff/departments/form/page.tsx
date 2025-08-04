"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Card, CardHeader, CardTitle, CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

import { toast } from "sonner";

import {
  departmentSchema,
  formSchema,
  type DepartmentFormData,
  transformFormToApiData
} from "@/types/department";

export default function DepartmentFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deptId = searchParams.get("id");
  const isEditing = !!deptId;

  const form = useForm<DepartmentFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      location: "",
      budget: "0",
      headCount: "0",
      isActive: true,
    },
  });

  useEffect(() => {
    if (deptId) {
      const fetchDepartment = async () => {
        try {
          const res = await fetch(`/api/departments/${deptId}`);
          const result = await res.json();

          if (result.success) {
            const dept = result.data;

            Object.entries(dept).forEach(([key, value]) => {
              if (
                key !== "id" &&
                key !== "createdAt" &&
                key !== "updatedAt"
              ) {
                const fieldKey = key as keyof DepartmentFormData;
                if (fieldKey === "budget" || fieldKey === "headCount") {
                  form.setValue(fieldKey, String(value));
                } else {
                  form.setValue(fieldKey, value as any);
                }
              }
            });
          } else {
            throw new Error(result.error);
          }
        } catch (error: any) {
          toast.error(error.message || "Failed to fetch department details");
          router.push("/staff/departments");
        }
      };

      fetchDepartment();
    }
  }, [deptId, form, router]);

  const onSubmit = async (data: DepartmentFormData) => {
    try {
      // Transform the form data to API format
      const apiData = transformFormToApiData(data);
      
      // Validate the transformed data against the API schema
      const validData = departmentSchema.parse(apiData);

      const url = deptId
        ? `/api/departments/${deptId}`
        : `/api/departments`;
      const method = deptId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validData),
      });

      const result = await res.json();

      if (result.success) {
        toast.success(isEditing ? "Department updated successfully" : "Department created successfully");
        router.push("/staff/departments");
      } else {
        throw new Error(result.message || "Failed to save department");
      }
    } catch (error: any) {
      const errorMessage = error?.message || "Something went wrong";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="p-2 md:p-6 lg:p-8 mt-10">
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Department" : "Create New Department"}</CardTitle>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name <span className="text-destructive">*</span></FormLabel>
                    <FormControl><Input placeholder="Enter department name" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter department description" className="min-h-[100px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location <span className="text-destructive">*</span></FormLabel>
                    <FormControl><Input placeholder="Enter location" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="budget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input type="text" inputMode="numeric" pattern="[0-9]*" placeholder="Enter budget" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="headCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Head Count <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input type="text" inputMode="numeric" pattern="[0-9]*" placeholder="Enter head count" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value === "Active")}
                      value={field.value ? "Active" : "Inactive"}
                    >
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => router.push("/staff/departments")}>
                  Cancel
                </Button>
                <Button type="submit">
                  {isEditing ? "Update Department" : "Create Department"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
