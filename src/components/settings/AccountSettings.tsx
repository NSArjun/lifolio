"use client";
import { useClerk, useUser } from "@clerk/react";
import { LogOut, UserCog } from "lucide-react";
import { authEnabled } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Section } from "./Section";

/** Signed-in account, from Clerk. Hidden when sign-in isn't configured. */
export function AccountSettings() {
  if (!authEnabled) return null;
  return <Account />;
}

function Account() {
  const { user } = useUser();
  const clerk = useClerk();
  if (!user) return null;
  const email = user.primaryEmailAddress?.emailAddress;
  return (
    <Section id="account" title="Account" description="You're signed in. Your planner data stays on this device; your account keeps sign-in secure across devices." deco={{ variant: "heart", color: "mint" }}>
      <div className="flex flex-wrap items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={user.imageUrl} alt="" className="h-14 w-14 rounded-full border-2 border-line object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{user.fullName || user.username || email}</p>
          {email && <p className="truncate text-sm text-muted">{email}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" icon={<UserCog size={15} />} onClick={() => clerk.openUserProfile()}>Manage account</Button>
          <Button size="sm" variant="coral" icon={<LogOut size={15} />} onClick={() => clerk.signOut({ redirectUrl: "/" })}>Sign out</Button>
        </div>
      </div>
    </Section>
  );
}
