import { redirect } from "next/navigation";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getParticipantDashboardData } from "@/lib/server-data";
import { SubmissionWorkspace } from "@/components/submission-workspace";

export const dynamic = "force-dynamic";

export default async function SubmitPage() {
  const user = await getCurrentUserFromRequest();
  if (!user) {
    redirect("/login");
  }

  const data = await getParticipantDashboardData(user);

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            PROJECT SUBMISSION PORTAL
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a] sm:text-4xl">
            Submit Your Megathon Project
          </h1>
          <p className="mt-2 text-sm text-[#3e526b]">
            Save drafts anytime, attach your Git repository and demo URL, upload
            a protected PDF/PPTX presentation deck, and lock final submission
            before cutoff.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <SubmissionWorkspace
          user={user}
          config={data.config}
          challenges={data.challenges}
          deadlinePassed={data.submissionDeadlinePassed}
          team={
            data.team
              ? {
                  id: data.team.id,
                  name: data.team.name,
                  leaderUserId: data.team.leaderUserId,
                  challengeId: data.team.challengeId,
                  memberCount: data.team.members.length,
                }
              : null
          }
          initialSubmission={
            data.submission
              ? {
                  id: data.submission.id,
                  challengeId: data.submission.challengeId,
                  title: data.submission.title,
                  description: data.submission.description,
                  techStack: data.submission.techStack,
                  repoUrl: data.submission.repoUrl,
                  demoUrl: data.submission.demoUrl,
                  status: data.submission.status,
                  submittedAt: data.submission.submittedAt,
                  updatedAt: data.submission.updatedAt,
                  presentationFile: data.submission.presentationFile,
                }
              : null
          }
        />
      </section>
    </main>
  );
}
