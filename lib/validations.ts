import { z } from "zod";

export const submissionSchema = z.object({
  githubLink: z
    .string()
    .url("Please enter a valid URL")
    .regex(
      /^https?:\/\/(www\.)?github\.com\/.+/,
      "Must be a valid GitHub repository URL",
    ),
  kaggleLink: z
    .string()
    .url("Please enter a valid URL")
    .regex(/^https?:\/\/(www\.)?kaggle\.com\/.+/, "Must be a valid Kaggle URL")
    .optional()
    .or(z.literal("")),
  websiteLink: z
    .string()
    .url("Please enter a valid URL")
    .optional()
    .or(z.literal("")),
});

export type SubmissionFormData = z.infer<typeof submissionSchema>;

export const trackSchema = z.object({
  name: z.string().min(1, "Track name is required"),
  description: z.string().min(1, "Description is required"),
  image: z.string().optional(),
});

export type TrackFormData = z.infer<typeof trackSchema>;

export const taskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string().min(1, "Description is required"),
  steps: z.string().optional(),
  image: z.string().optional(),
  deadline: z.string().optional(),
});

export type TaskFormData = z.infer<typeof taskSchema>;

export const reviewSchema = z.object({
  status: z.enum(["accepted", "rejected"]),
  adminNote: z.string().optional(),
});

export type ReviewFormData = z.infer<typeof reviewSchema>;
