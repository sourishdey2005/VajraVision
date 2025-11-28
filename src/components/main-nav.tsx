"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScanSearch, LineChart } from "lucide-react";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { VajraVisionLogo } from "./vajra-vision-logo";

const links = [
  { href: "/", label: "Defect Analysis", icon: ScanSearch },
  { href: "/predictive-analysis", label: "Predictive Analysis", icon: LineChart },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full">
      <div className="h-14 flex items-center px-4 border-b">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <VajraVisionLogo />
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-2">
        <SidebarMenu className="px-2">
          {links.map((link) => (
            <SidebarMenuItem key={link.href}>
              <Link href={link.href} className="block">
                <SidebarMenuButton
                  isActive={pathname === link.href}
                  tooltip={{ children: link.label, side: 'right' }}
                >
                  <link.icon className="flex-shrink-0" />
                  <span className="truncate">{link.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </div>
    </div>
  );
}
