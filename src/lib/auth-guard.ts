import { redirect } from "next/navigation";
import { auth, isAllowedOwnerEmail } from "@/auth";

export async function requireOwner() {
  const session = await auth();
  const email = session?.user?.email;
  if (!session || !isAllowedOwnerEmail(email)) {
    redirect("/login");
  }
  return session;
}

export async function requireOwnerApi(): Promise<boolean> {
  const session = await auth();
  return Boolean(session) && isAllowedOwnerEmail(session?.user?.email);
}
