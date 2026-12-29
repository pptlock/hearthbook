import { redirect } from "next/navigation";
import { BookOpen, Lock, ShieldCheck } from "lucide-react";
import { auth, isAllowedOwnerEmail, signIn } from "@/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session && isAllowedOwnerEmail(session.user?.email)) {
    redirect("/");
  }

  const params = await searchParams;
  const error = params?.error;

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#FAF6F0]">
      <div className="w-full max-w-md rounded-2xl bg-[#FFFDF9] border border-[#E4D9C8] shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#B45335]/10 border border-[#B45335]/20 flex items-center justify-center text-[#B45335]">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#2C221E] tracking-tight">
              Hearthbook
            </h1>
            <p className="text-xs text-[#6E5D53]">Personal Reading Sanctuary</p>
          </div>
        </div>

        <p className="text-sm text-[#4D3F37] leading-relaxed mb-6">
          This is a strictly private bookshelf and reading journal. Only the
          owner&apos;s verified Google account can sign in.
        </p>

        {error && (
          <div className="mb-5 rounded-xl border border-[#B45335]/30 bg-[#B45335]/10 px-4 py-3 text-sm text-[#8F3A22] space-y-1">
            {error === "AccessDenied" ? (
              <p>
                Access denied: That Google account does not match{" "}
                <code className="text-xs font-mono">ALLOWED_EMAIL</code>. Click below to
                choose your owner Google account.
              </p>
            ) : error === "Configuration" ? (
              <p>
                Server auth configuration error. Check{" "}
                <code className="text-xs font-mono">AUTH_SECRET</code>,{" "}
                <code className="text-xs font-mono">AUTH_GOOGLE_ID</code>,{" "}
                <code className="text-xs font-mono">AUTH_GOOGLE_SECRET</code>, and{" "}
                <code className="text-xs font-mono">ALLOWED_EMAIL</code> in Vercel.
              </p>
            ) : (
              <p>
                Sign-in could not be completed ({error}). Please choose your owner Google
                account and try again.
              </p>
            )}
          </div>
        )}

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" }, { prompt: "select_account" });
          }}
        >
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-3 rounded-xl bg-[#2C221E] hover:bg-[#3D302B] text-[#FAF6F0] font-medium py-3 px-4 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            Choose Google Account to Sign In
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E4D9C8] flex items-center justify-between text-xs text-[#6E5D53]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#4F6F58]" />
            Single-owner lock
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B45335]" />
            No indexing / No AI scraping
          </span>
        </div>
      </div>
    </main>
  );
}
