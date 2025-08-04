import { z } from "zod";

// Form input type (for react-hook-form)
export type DepartmentFormData = {
  name: string;
  description: string;
  location: string;
  budget: string;      // kept as string for form inputs
  headCount: string;   // kept as string for form inputs
  isActive: boolean;
};

// Base schema with common validations
const baseSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(3, "Description must be at least 3 characters"),
  location: z.string().min(3, "Location must be at least 3 characters"),
  isActive: z.boolean(),
});

// Schema for form validation only
export const formSchema = baseSchema.extend({
  budget: z.string().regex(/^\d+$/, "Budget must be a valid number"),
  headCount: z.string().regex(/^\d+$/, "Head count must be a valid number"),
});

// Final schema used in API (with number fields)
export const departmentSchema = baseSchema.extend({
  budget: z.number(),
  headCount: z.number(),
});

// Helper function to transform form data to API format
export const transformFormToApiData = (data: DepartmentFormData) => {
  return {
    ...data,
    budget: Number(data.budget),
    headCount: Number(data.headCount),
  };
};

// Final department type for backend/API use
export type Department = z.infer<typeof departmentSchema>;
