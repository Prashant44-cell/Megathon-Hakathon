import { z } from "zod";

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name is too long."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(120, "Email address is too long.")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
  college: z
    .string()
    .trim()
    .min(2, "Enter your college or institution name.")
    .max(140, "College name is too long."),
  department: z
    .string()
    .trim()
    .min(2, "Enter your department or degree program.")
    .max(100, "Department name is too long."),
  yearOfStudy: z.enum([
    "1st Year",
    "2nd Year",
    "3rd Year",
    "4th Year",
    "Postgraduate",
    "Other",
  ]),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number is too long.")
    .refine(
      (val) => val === "" || /^[+\d][\d\s-]{7,18}$/.test(val),
      "Enter a valid phone number or leave blank."
    ),
  acceptRules: z.literal(true, {
    errorMap: () => ({
      message: "You must accept the Megathon rules and Code of Conduct.",
    }),
  }),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Password is required."),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .transform((v) => v.toLowerCase()),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Invalid or missing reset token."),
  password: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(128),
});

export const studentProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  college: z.string().trim().min(2).max(140),
  department: z.string().trim().min(2).max(100),
  degree: z.string().trim().min(2).max(40),
  yearOfStudy: z.enum([
    "1st Year",
    "2nd Year",
    "3rd Year",
    "4th Year",
    "Postgraduate",
    "Other",
  ]),
  graduationYear: z.number().int().min(2024).max(2035),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine(
      (v) => v === "" || /^[+\d][\d\s-]{7,18}$/.test(v),
      "Invalid phone number."
    ),
  skills: z.array(z.string().trim().min(1).max(40)).max(25),
  interests: z.array(z.string().trim().min(1).max(60)).max(20),
  preferredDomains: z.array(z.string().trim().min(1).max(60)).max(15),
  experienceLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  preferredTypes: z.array(z.string().trim().min(1).max(40)).max(10),
  preferredMode: z.enum(["Any", "Online", "Offline", "Hybrid"]),
  preferredLocation: z.string().trim().max(100),
  portfolioUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === "" || /^https:\/\/.+/i.test(v),
      "Portfolio URL must start with https://"
    ),
  githubUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === "" || /^https:\/\/.+/i.test(v),
      "GitHub URL must start with https://"
    ),
});

export const notificationPrefsSchema = z.object({
  emailEnabled: z.boolean(),
  digestFrequency: z.enum(["instant", "daily", "weekly", "off"]),
  notifyNewMatches: z.boolean(),
  notifyDeadlines: z.boolean(),
  notifyFacultyRecs: z.boolean(),
  notifySavedUpdates: z.boolean(),
  reminderDaysBefore: z.number().int().min(1).max(14),
});

export const applicationUpdateSchema = z.object({
  opportunityId: z.string().trim().min(1),
  status: z.enum([
    "Saved",
    "Preparing",
    "Applied",
    "Shortlisted",
    "Participating",
    "Completed",
    "Not Selected",
    "Withdrawn",
    "Closed",
  ]),
  notes: z.string().trim().max(2000).optional().default(""),
  appliedAt: z.string().trim().max(40).nullable().optional(),
  projectUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === "" || /^https:\/\/.+/i.test(v),
      "Project URL must start with https://"
    )
    .optional()
    .default(""),
  outcomeSummary: z.string().trim().max(500).optional().default(""),
  certificateFileId: z.string().trim().nullable().optional(),
});

export const facultyRecommendationSchema = z.object({
  opportunityId: z.string().trim().min(1),
  targetType: z.enum(["student", "department", "cohort"]),
  targetUserId: z.string().trim().nullable().optional(),
  targetDepartment: z.string().trim().nullable().optional(),
  targetYear: z.string().trim().nullable().optional(),
  note: z.string().trim().min(5, "Include a brief recommendation note.").max(1000),
  guidance: z.string().trim().max(1500).optional().default(""),
});

export const createTeamSchema = z.object({
  action: z.literal("create"),
  name: z
    .string()
    .trim()
    .min(2, "Team name must be at least 2 characters.")
    .max(60, "Team name must be 60 characters or fewer."),
  challengeId: z.string().trim().optional().nullable(),
});

export const joinTeamSchema = z.object({
  action: z.literal("join"),
  inviteCode: z
    .string()
    .trim()
    .min(6, "Enter a valid invite code.")
    .max(16)
    .transform((v) => v.toUpperCase()),
});

export const assignLeaderSchema = z.object({
  action: z.literal("assignLeader"),
  newLeaderUserId: z.string().trim().min(1, "Select a team member."),
});

export const selectChallengeSchema = z.object({
  action: z.literal("selectChallenge"),
  challengeId: z.string().trim().min(1, "Choose a challenge."),
});

export const leaveTeamSchema = z.object({
  action: z.literal("leave"),
});

export const submissionSchema = z.object({
  mode: z.enum(["draft", "submitted"]),
  challengeId: z.string().trim().min(1, "Please select a problem statement."),
  title: z
    .string()
    .trim()
    .min(3, "Project title must be at least 3 characters.")
    .max(120, "Project title must be 120 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(10, "Provide a meaningful project description.")
    .max(4000, "Description must be 4000 characters or fewer."),
  techStack: z
    .array(z.string().trim().min(1).max(40))
    .max(15, "Limit technology tags to 15 items."),
  repoUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || /^https:\/\/.+/i.test(v),
      "Repository URL must start with https://"
    ),
  demoUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || /^https:\/\/.+/i.test(v),
      "Demo URL must start with https://"
    ),
  presentationFileId: z.string().trim().nullable().optional(),
});

export const evaluationSchema = z.object({
  submissionId: z.string().trim().min(1),
  status: z.enum(["draft", "final"]),
  rubricScores: z.record(z.string(), z.number().min(0).max(100)),
  feedback: z.string().trim().max(3000),
});

export function isValidHttpsUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}
