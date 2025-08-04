import { z } from "zod";

export const employeeSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  departmentId: z.string().min(1, "Department is required"),
  position: z.string().min(2, "Position must be at least 2 characters"),
  employmentType: z.enum(["Full-time", "Part-time", "Contract", "Intern"]),
  startDate: z.string().min(1, "Start date is required"),
  salary: z.number().min(0, "Salary must be a positive number"),
  status: z.enum(["Active", "Inactive", "On Leave", "Terminated"]),
});

export type Employee = z.infer<typeof employeeSchema>; 