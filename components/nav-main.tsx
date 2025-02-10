"use client";

import { usePathname } from "next/navigation";
import { ChevronRightIcon } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { useSettings } from "@/hooks/use-settings";
import { ExperimentalFeature } from "@/lib/default-settings";
import { cn } from "@/lib/utils";
import { sidebarContent } from "@/data/sidebar-content";

//
export function NavMain({
  isAuthenticated,
  ...props
}: {
  isAuthenticated: boolean;
} & React.ComponentPropsWithoutRef<typeof SidebarMenu>) {
  const items = sidebarContent.navMain;

  const { setOpenMobile } = useSidebar();
  const { experimental } = useSettings();
  const pathname = "/" + usePathname().split("/")[1];
  // console.log("pathname:", pathname);

  return (
    <SidebarMenu {...props}>
      <SidebarGroup>
        {/* <SidebarGroupLabel>Freediving Competitions</SidebarGroupLabel> */}
        {items
          .filter(
            (item) =>
              (!item.requiredExperimentalFeature ||
                experimental[
                  item.requiredExperimentalFeature as ExperimentalFeature
                ]) &&
              (!item.requiresAuthentication || isAuthenticated)
          )
          .map((item) => (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={item.submenuDefaultOpen}
            >
              <SidebarMenuItem>
                {item.submenuItems?.length ? (
                  <>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton asChild tooltip={item.title}>
                        <Link href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuAction className="data-[state=open]:rotate-90">
                        <ChevronRightIcon />
                        <span className="sr-only">Toggle</span>
                      </SidebarMenuAction>
                    </CollapsibleTrigger>
                  </>
                ) : (
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    className={cn(
                      item.url === pathname && "font-extrabold bg-accent"
                    )}
                  >
                    <Link href={item.url} onClick={() => setOpenMobile(false)}>
                      <item.icon
                        strokeWidth={item.url === pathname ? 3 : undefined}
                      />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                )}

                {item.submenuItems?.length ? (
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.submenuItems?.map((submenuItem) => (
                        <SidebarMenuSubItem key={submenuItem.title}>
                          <SidebarMenuSubButton asChild>
                            <Link
                              href={submenuItem.url}
                              onClick={() => setOpenMobile(false)}
                            >
                              <span>{submenuItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                ) : null}
              </SidebarMenuItem>
            </Collapsible>
          ))}
      </SidebarGroup>
    </SidebarMenu>
  );
}
