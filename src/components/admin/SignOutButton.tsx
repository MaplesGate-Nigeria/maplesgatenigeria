import { signOut } from "@/app/(auth)/actions";
import { smallButton } from "./ui";

export function SignOutLink() {
  return (
    <form action={signOut} className="mt-6">
      <button type="submit" className="text-[14px] font-semibold text-navy-900 underline decoration-navy-900/40 underline-offset-4 hover:decoration-signal">
        Sign out
      </button>
    </form>
  );
}

export function SignOutButton({ className = "" }: { className?: string }) {
  return (
    <form action={signOut}>
      <button type="submit" className={`${smallButton} ${className}`}>
        Sign out
      </button>
    </form>
  );
}
