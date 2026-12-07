import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { cookies } from "next/headers";
import { VaultWrapper } from "@/components/vault-wrapper";
import { ThemeToggle } from "@/components/theme-toggle";
import { DashboardHeaderTitle } from "@/components/dashboard-header-title";
import { UserButton } from "@clerk/nextjs";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const cookieStore = await cookies();
    const sidebarState = cookieStore.get("sidebar_state")?.value;

    const defaultOpen = sidebarState ? sidebarState === "true" : true;

    return (
        <VaultWrapper>
            <SidebarProvider
                className="h-svh min-h-0 overflow-hidden"
                defaultOpen={defaultOpen}
                style={
                    {
                        "--sidebar-width": "14rem",
                        "--sidebar-width-icon": "3rem",
                    } as React.CSSProperties
                }
            >
                <AppSidebar />
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
                    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border bg-background/80 backdrop-blur px-4">
                        <SidebarTrigger className="size-9 p-0 [&_svg]:size-4" />
                        <DashboardHeaderTitle />
                        <div className="ml-auto flex items-center gap-2">
                            <ThemeToggle />
                            <div className="md:hidden">
                                <UserButton
                                    userProfileMode="modal"
                                    appearance={{
                                        elements: {
                                            userButtonPopoverCard: "z-[100] shadow-xl border border-border bg-background",
                                        },
                                    }}
                                />
                            </div>
                        </div>
                    </header>
                    <main className="min-h-0 flex-1 overflow-y-auto md:overflow-hidden">{children}</main>
                </div>
            </SidebarProvider>
        </VaultWrapper>
    );
}
