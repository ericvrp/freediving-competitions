/**
 * NavLink component that extends Next.js Link functionality with active route styling
 * @component
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type NavLinkProps = ComponentProps<typeof Link> & {
  activeClassName?: string;
  children: React.ReactNode;
};

const DEFAULT_ACTIVE_CLASSNAME = "opacity-100"; // text-blue-500 font-bold

export function ActiveLink({
  activeClassName = DEFAULT_ACTIVE_CLASSNAME,
  children,
  ...props
}: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === props.href;
  // if (isActive) console.log(pathname, "is active");

  return (
    <Link
      {...props}
      className={cn(
        props.className,
        isActive ? activeClassName : "opacity-60 hover:opacity-100"
      )}
    >
      {children}
    </Link>
  );
}
