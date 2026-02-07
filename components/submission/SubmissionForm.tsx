"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { submissionSchema, type SubmissionFormData } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface SubmissionFormProps {
  taskId: string;
  onSubmitted: () => void;
}

export default function SubmissionForm({
  taskId,
  onSubmitted,
}: SubmissionFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SubmissionFormData>({
    resolver: zodResolver(submissionSchema),
    defaultValues: {
      githubLink: "",
      kaggleLink: "",
      websiteLink: "",
    },
  });

  const onSubmit = async (data: SubmissionFormData) => {
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId,
          githubLink: data.githubLink,
          kaggleLink: data.kaggleLink || null,
          websiteLink: data.websiteLink || null,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || "Failed to submit");
        return;
      }

      toast.success("Task submitted successfully!");
      onSubmitted();
    } catch {
      toast.error("Failed to submit task");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="githubLink" className="text-sm md:text-base">
          Github repo link
        </Label>
        <Input
          id="githubLink"
          placeholder="https://github.com/example/repo"
          {...register("githubLink")}
        />
        {errors.githubLink && (
          <p className="text-sm text-destructive">
            {errors.githubLink.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="kaggleLink" className="text-sm md:text-base">
          Kaggle link (Optional)
        </Label>
        <Input
          id="kaggleLink"
          placeholder="https://www.kaggle.com/username/dataset"
          {...register("kaggleLink")}
        />
        {errors.kaggleLink && (
          <p className="text-sm text-destructive">
            {errors.kaggleLink.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="websiteLink" className="text-sm md:text-base">
          Website link (Optional)
        </Label>
        <Input
          id="websiteLink"
          placeholder="https://www.example.com"
          {...register("websiteLink")}
        />
        {errors.websiteLink && (
          <p className="text-sm text-destructive">
            {errors.websiteLink.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-purple-600 hover:bg-purple-700"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Submitting..." : "Submit"}
      </Button>
    </form>
  );
}
