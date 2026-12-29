import { redirect } from "next/navigation";
import { BookOpen } from "lucide-react";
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
    <main className="min-h-screen grid lg:grid-cols-2 bg-[#F7F3EC]">
      {/* Left Editorial Panel */}
      <div className="hidden lg:flex flex-col justify-between p-14 bg-[#EFE9DF] border-r border-[#E2D9CB]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#9E472A] text-[#FCFBF8] flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-serif text-xl font-semibold tracking-tight text-[#1F1A17]">
            Hearthbook
          </span>
        </div>

        <div className="max-w-md space-y-5">
          <h1 className="font-serif text-4xl font-semibold text-[#1F1A17] leading-[1.15] tracking-tight">
            A quiet room for everything you read.
          </h1>
          <p className="text-base text-[#6B5E54] leading-relaxed">
            Keep your shelves, chapter-by-chapter thoughts, favorite passages, and reading
            hours in one calm, personal space.
          </p>
        </div>

        <p className="text-xs text-[#96887C]">Personal Edition</p>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#9E472A] text-[#FCFBF8] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-serif text-xl font-semibold text-[#1F1A17]">
              Hearthbook
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#1F1A17] tracking-tight">
              Welcome back
            </h2>
            <p className="text-sm text-[#6B5E54]">
              Sign in with your Google account to open your library.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-[#9E472A]/30 bg-[#9E472A]/8 px-4 py-3 text-sm text-[#85361C]">
              {error === "AccessDenied"
                ? "That Google account is not authorized. Please select your owner account."
                : error === "Configuration"
                  ? "Auth configuration error. Check your Vercel environment variables."
                  : `Sign-in failed (${error}). Please try again.`}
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
              className="w-full flex items-center justify-center gap-3 rounded-xl bg-[#1F1A17] hover:bg-[#332B26] text-[#FCFBF8] text-sm font-medium py-3.5 px-5 transition-colors shadow-xs cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              Continue with Google
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
