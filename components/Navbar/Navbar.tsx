"use client";

import ThemeToggle from "./ThemeToggle";
import { useSession, signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LogOut, Shield } from "lucide-react";
import { SkepsisLogo } from "../skepsis/SkepsisLogo";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b border-border/40">
      <Link
          href="/"
          aria-label="Go to home"
          className="flex items-center gap-4"
        >
          <SkepsisLogo />
        </Link>

      <div className="flex items-center gap-3">
        {session?.user?.role === "admin" && (
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="gap-2">
              <Shield className="h-4 w-4" />
              Admin
            </Button>
          </Link>
        )}
        {session && (
          <>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                Dashboard
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      window.location.href = "/";
                    },
                  },
                })
              }
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </>
        )}
        <ThemeToggle />
      </div>
    </nav>
  );
}
