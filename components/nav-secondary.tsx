import * as React from "react";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { sidebarContent } from "@/data/sidebar-content";

export function NavSecondary({
  isAuthenticated,
  ...props
}: {
  isAuthenticated: boolean;
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
  const items = sidebarContent.navSecondary;

  const { setOpenMobile } = useSidebar();
  const pathname = usePathname();

  return (
    <SidebarGroup {...props}>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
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
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
