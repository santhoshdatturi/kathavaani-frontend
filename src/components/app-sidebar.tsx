import { UserButton } from "@clerk/react";
import { HistoryIcon, LayoutDashboardIcon, Settings2Icon, UsersIcon } from "lucide-react";
import { Link, useLocation } from "react-router";
import { BrandLogo } from "@/components/brand-logo";
import { BrandWordmark } from "@/components/brand-wordmark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV_ITEMS = [
  {
    title: "Ledger",
    to: "/ledger",
    icon: UsersIcon,
  },
  {
    title: "Dashboard",
    to: "/dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    title: "History",
    to: "/history",
    icon: HistoryIcon,
  },
  {
    title: "Preferences",
    to: "/settings",
    icon: Settings2Icon,
  },
] as const;

export function AppSidebar() {
  const { pathname } = useLocation();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex h-12 shrink-0 flex-row items-center gap-2 overflow-hidden border-b border-sidebar-border px-3 py-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Link
          to="/ledger"
          aria-label="Khatha Vaani"
          className="flex min-w-0 items-center gap-2 text-sidebar-foreground"
        >
          <BrandLogo className="size-6 shrink-0" aria-hidden="true" />
          <BrandWordmark
            className="shrink-0 whitespace-nowrap! text-sidebar-foreground transition-opacity duration-200 group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:overflow-hidden group-data-[collapsible=icon]:opacity-0"
            aria-hidden="true"
          />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.to ||
                  (item.to === "/ledger" &&
                    (pathname.startsWith("/customers/") || pathname.startsWith("/suppliers/")));
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={<Link to={item.to} />}
                    >
                      <Icon aria-hidden="true" />
                      <span className="whitespace-nowrap">{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="overflow-hidden border-t border-sidebar-border px-2.5 py-2">
        <div className="flex h-8 w-full items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
          <div className="flex min-w-0 flex-1 items-center overflow-hidden group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:justify-center">
            <UserButton
              showName
              appearance={{
                elements: {
                  rootBox: "flex! w-full! group-data-[collapsible=icon]:w-auto!",
                  userButtonTrigger:
                    "flex! w-full! justify-between! rounded-md px-1 py-1 hover:bg-sidebar-accent group-data-[collapsible=icon]:w-auto! group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:px-0!",
                  userButtonBox:
                    "flex! w-full! items-center! justify-between! gap-2 group-data-[collapsible=icon]:w-auto! group-data-[collapsible=icon]:justify-center!",
                  userButtonAvatarBox: "order-last shrink-0",
                  userButtonOuterIdentifier:
                    "order-first truncate! whitespace-nowrap! text-left text-xs font-medium text-sidebar-foreground transition-opacity duration-200 group-data-[collapsible=icon]:w-0! group-data-[collapsible=icon]:overflow-hidden! group-data-[collapsible=icon]:opacity-0!",
                },
              }}
            />
          </div>
          <div className="flex h-8 shrink-0 items-center gap-1.5 transition-opacity duration-200 group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:overflow-hidden group-data-[collapsible=icon]:opacity-0">
            <Separator orientation="vertical" className="h-4 data-vertical:self-center" />
            <ThemeToggle />
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
