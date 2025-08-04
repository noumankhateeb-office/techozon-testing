import { z } from "zod";

export const jobSchema = z.object({
  jobTitle: z.string().min(3),
  jobCategory: z.string().min(3),
  jobDescription: z.string().min(10),
  designation: z.string().min(3),
  location: z.string().min(3),
  positionType: z.enum(["Full-time", "Part-time", "Internship", "Contract"]),
  projectDuration: z.number().min(1, "Duration must be at least 1"),
  durationUnit: z.enum(["Days", "Months", "Years"], {
    required_error: "Please select a duration unit",
    invalid_type_error: "Please select a valid duration unit"
  }),
  status: z.enum(["Active", "Inactive"]).default("Active")
});

export type Job = z.infer<typeof jobSchema>;

// Schema with transformation for API
export const jobSchemaWithTransform = jobSchema.transform((data) => ({
  ...data,
  projectDuration: Number(data.projectDuration),
}));
