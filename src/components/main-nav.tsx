
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScanSearch, LineChart, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";


const links = [
  { href: "/", label: "Defect Analysis", icon: ScanSearch },
  { href: "/live-inspection", label: "Live Inspection", icon: Video },
  { href: "/predictive-analysis", label: "Predictive Analysis", icon: LineChart },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            buttonVariants({ variant: pathname === link.href ? "default" : "ghost", size: "sm" }),
            "justify-start gap-2",
            pathname === link.href ? 
            "bg-primary text-primary-foreground" :
            "hover:bg-accent hover:text-accent-foreground"
          )}
        >
          <link.icon className="h-4 w-4" />
          <span>{link.label}</span>
        </Link>
      ))}
    </nav>
  );
}
