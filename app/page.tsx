import Link from "next/link";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";
import TrunkBackground from "@/components/trunk-background";
import { ChevronRight, ShieldCheck, LayoutDashboard, Github } from "lucide-react";

export default async function Home() {
    const { userId } = await auth();

    return (
        <div className="relative flex min-h-svh flex-col items-center justify-between overflow-x-clip px-5 py-10 sm:py-8 bg-[#f8fafc] bg-[url('/bg-gradient-light.jpg')] dark:bg-black dark:bg-[url('/bg-gradient.jpg')] bg-cover bg-center text-zinc-900 dark:text-zinc-100">
            <TrunkBackground />
            <Link
                href="https://github.com/Manav437/0password"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View 0Password on GitHub"
                className="absolute right-5 top-5 z-10 flex min-h-12 w-12 items-center justify-center [corner-shape:squircle] rounded-[50px] border border-zinc-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-white transition-all hover:bg-zinc-50 hover:border-zinc-300 dark:hover:border-zinc-600 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_-1px_0_0_rgba(0,0,0,0.06)_inset,0_2px_6px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] sm:right-8 sm:top-8"
            >
                <Github className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="relative z-10 flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-7 text-center sm:gap-8">
                <div className="flex items-center gap-2 rounded-full border border-sky-500/20 dark:border-white/50 bg-sky-50 dark:bg-white/70 px-3 py-1.5">
                    <ShieldCheck className="text-sky-600 dark:text-black" size={18} />
                    <span className="text-xs text-black dark:text-black">
                        Client-side encrypted passwords
                    </span>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex gap-3 items-center justify-center sm:gap-4">
                        <Image
                            src="/0password-icon.png"
                            height={50}
                            width={50}
                            alt="0Password Logo"
                        />

                        <span className="font-serif tracking-wide text-4xl sm:text-5xl text-zinc-800 dark:text-zinc-100">
                            0Password
                        </span>
                    </div>
                    <p className="mx-auto max-w-sm text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        Your passwords are encrypted on your device. Your master
                        password never leaves your browser.
                    </p>
                </div>

                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    Your master password can&apos;t be recovered.
                </div>

                <div className="flex w-full max-w-xs flex-col items-stretch gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
                    {userId ? (
                        <Link
                            prefetch={false}
                            href="/dashboard"
                            className="group flex min-h-12 items-center justify-center gap-2 [corner-shape:squircle] rounded-[50px] border border-zinc-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 text-sm font-medium text-zinc-900 dark:text-white transition-all hover:bg-zinc-50 hover:border-zinc-300 dark:hover:border-zinc-600 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_-1px_0_0_rgba(0,0,0,0.06)_inset,0_2px_6px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]"
                        >
                            <LayoutDashboard className="h-4 w-4" />
                            Go to Dashboard
                            <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-px" />
                        </Link>
                    ) : (
                        <>
                            <Link
                                href="/sign-up"
                                className="group flex min-h-12 tracking-wide items-center justify-center gap-1.5 [corner-shape:squircle] rounded-[50px] border border-zinc-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 text-sm font-medium text-zinc-900 dark:text-white transition-all hover:bg-zinc-50 hover:border-zinc-300 dark:hover:border-zinc-600 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_-1px_0_0_rgba(0,0,0,0.06)_inset,0_2px_6px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]"
                            >
                                Get Started
                                <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-px" />
                            </Link>
                            <Link
                                href="/sign-in"
                                className="flex min-h-12 tracking-wide items-center justify-center gap-2 [corner-shape:squircle] rounded-[50px] border border-zinc-200/60 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/70 px-5 text-sm text-zinc-600 dark:text-zinc-400 transition-all hover:bg-white hover:border-zinc-300 dark:hover:border-zinc-600 hover:text-zinc-900 dark:hover:text-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                            >
                                Sign In
                            </Link>
                        </>
                    )}
                </div>
            </div>

            <div className="relative z-10 px-2 text-center">
                <p className="font-serif text-xs text-zinc-500 dark:text-zinc-400 tracking-widest uppercase">
                    Open source · Your keys · your data
                </p>
            </div>
        </div>
    );
}
