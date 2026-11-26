"use client";

import Link from "next/link";
import Image from "next/image";
import { SignIn } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { useTheme } from "next-themes";

export default function Page() {
    const { resolvedTheme } = useTheme();

    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-x-clip px-4 py-8 sm:px-6 sm:py-12 bg-[#f8fafc] bg-[url('/bg-gradient-light.jpg')] dark:bg-black dark:bg-[url('/bg-gradient.jpg')] bg-cover bg-center">
            <div className="relative z-10 mb-6 flex w-full max-w-sm flex-row justify-center gap-3 items-center sm:mb-8 sm:gap-6">
                <Link href="/" className="shrink-0">
                    <Image
                        src="/0password-icon.png"
                        alt="0Password"
                        className="h-11 w-11 sm:h-14 sm:w-14 drop-shadow-[0_0_12px_rgba(56,189,248,0.35)]"
                        width={56}
                        height={56}
                    />
                </Link>
                <div className="flex flex-col gap-px">
                    <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-800 dark:text-zinc-100 tracking-tight">
                        0Password
                    </h1>
                    <span className="text-sm text-zinc-500 dark:text-zinc-400 sm:text-base">
                        Log in to your account
                    </span>
                </div>
            </div>
            <SignIn
                forceRedirectUrl="/dashboard"
                appearance={{
                    baseTheme: resolvedTheme === "dark" ? dark : undefined,
                    elements: {
                        rootBox: "relative z-10 w-full max-w-sm",
                        cardBox: "w-full max-w-full",
                        card: "w-full px-5 py-6 sm:px-8 sm:py-8 bg-white/80 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 backdrop-blur-xl shadow-xl",
                        formFieldInput: "text-base sm:text-sm bg-white/90 dark:bg-zinc-900/80 border-zinc-200 dark:border-zinc-700/70",
                        headerTitle: "hidden",
                        headerSubtitle: "hidden",
                        header: "hidden",
                    },
                }}
            />
        </div>
    );
}
