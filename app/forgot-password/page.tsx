import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const dynamic = "force-dynamic";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="blueprint-grid flex min-h-[70vh] items-center justify-center px-4 py-12">
      <ForgotPasswordForm initialToken={params.token ?? ""} />
    </main>
  );
}
