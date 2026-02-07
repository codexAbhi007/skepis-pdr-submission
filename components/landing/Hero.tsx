"use client";

import SocialIcons from "./SocialIcons";
import Image from "next/image";
import { signIn, useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

export default function Hero() {
  const { data: session } = useSession();
  const router = useRouter();

  const handleSignIn = async () => {
    if (session) {
      router.push("/dashboard");
      return;
    }
    await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  };

  return (
    <section className="relative overflow-hidden min-h-[calc(100vh-73px)]">
      {/* ── Decorative background elements ── */}

      {/* Orange diamond */}
      {/* <div className="absolute top-24 left-8 md:left-16 w-20 h-20 md:w-28 md:h-28 bg-orange-500 rotate-45 rounded-md opacity-80 animate-[float_6s_ease-in-out_infinite]" /> */}

      {/* Orange curly brace */}
      {/* <div className="absolute bottom-32 left-6 md:left-12 text-orange-500 text-[120px] md:text-[160px] leading-none font-extralight select-none opacity-70 animate-[float_8s_ease-in-out_infinite_1s]">
        {"{"}
      </div> */}

      {/* Green blurry circle – top right */}
      {/* <div className="absolute top-28 right-8 md:right-20 w-24 h-24 md:w-32 md:h-32 rounded-full bg-green-700 blur-2xl opacity-50 animate-[float_7s_ease-in-out_infinite_0.5s]" /> */}

      {/* Blue blurry circle – bottom right */}
      <div className="absolute bottom-16 right-4 md:right-12 w-16 h-16 md:w-20 md:h-20 rounded-full bg-blue-600 blur-xl opacity-50 animate-[float_9s_ease-in-out_infinite_2s]" />

      {/* Faint purple glow behind content */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />

      {/* Small floating dots */}
      {/* <div className="absolute top-[15%] right-[30%] w-3 h-3 rounded-full bg-accent/60 animate-[float_5s_ease-in-out_infinite_0.3s]" />
      <div className="absolute bottom-[25%] left-[35%] w-2 h-2 rounded-full bg-orange-400/50 animate-[float_6s_ease-in-out_infinite_1.5s]" /> */}

      {/* ── Main content (unchanged layout) ── */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center px-8 py-20 mx-auto max-w-7xl">
        {/* Left */}
        <div className="space-y-6">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
            <span className="text-accent dark:text-white">Learn with</span>
            <br />
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-foreground via-accent to-foreground bg-[length:200%_auto] bg-clip-text text-transparent animate-[shimmer_3s_linear_infinite]">
                Project Dev Rush
              </span>
              <span className="absolute -bottom-2 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-transparent via-accent to-transparent animate-[glow-line_2s_ease-in-out_infinite]" />
            </span>
          </h1>

          <p className="text-muted-foreground max-w-md text-base md:text-lg">
            Discover tracks tailored to{" "}
            <strong className="text-foreground">your interests</strong>,
            offering insights into{" "}
            <strong className="text-foreground">real-world projects</strong>,
            <strong className="text-foreground">practical skills</strong>, and
            valuable experiences to help you grow and succeed.
          </p>

          <SocialIcons />

          <HoverBorderGradient
            onClick={handleSignIn}
            containerClassName="w-64"
            className="flex items-center justify-center w-full px-6 py-2.5 text-base font-medium"
            duration={1.5}
          >
            {session ? "Go to Dashboard" : "Sign In"}
          </HoverBorderGradient>
        </div>

        {/* Right */}
        <div className="flex justify-center">
          <div className="bg-white rounded-2xl shadow-xl dark:bg-neutral-900 overflow-hidden w-full max-w-xl">
            <Image
              src="/project-dev-rush.jpeg"
              alt="Project Dev Rush"
              className="w-full h-auto"
              width={1200}
              height={675}
              sizes="(min-width: 768px) 576px, 100vw"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
