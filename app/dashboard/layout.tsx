import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { cookies } from "next/headers";
import { VaultWrapper } from "@/components/vault-wrapper";
import { ThemeToggle } from "@/components/theme-toggle";
import { DashboardHeaderTitle } from "@/components/dashboard-header-title";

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
                    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-1 border-b border-sidebar-border bg-background/80 backdrop-blur px-4 sm:gap-2">
                        <SidebarTrigger className="size-9" />
                        <div className="mx-0 h-4 w-px bg-border sm:mx-2" />
                        <DashboardHeaderTitle />
                        <div className="ml-auto flex items-center gap-2">
                            <ThemeToggle />
                        </div>
                    </header>
                    <main className="min-h-0 flex-1 overflow-y-auto md:overflow-hidden">{children}</main>
                </div>
            </SidebarProvider>
        </VaultWrapper>
    );
}
