"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/interests", label: "Service interests" },
  { href: "/admin/leads", label: "Leads & follow-ups" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/users", label: "Users & roles" },
  { href: "/admin/settings", label: "Website settings" },
  { href: "/admin/profile", label: "Admin profile" },
];

export function AdminNavigation() {
  const router = useRouter();
  const [unread, setUnread] = useState<number | null>(null);
  const [refreshError, setRefreshError] = useState(false);

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const response = await fetch("/api/admin/notifications?page=1&pageSize=1");
        if (!response.ok) throw new Error("Notification refresh failed.");
        const result = await response.json() as { unreadCount: number };
        if (active) {
          setUnread(result.unreadCount);
          setRefreshError(false);
          router.refresh();
        }
      } catch {
        if (active) setRefreshError(true);
      }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [router]);

  return (
    <>
      <nav className="dashboard-nav" aria-label="Admin dashboard navigation">
        {items.map((item) => <Link key={item.href} href={item.href}>{item.label}{item.href === "/admin/notifications" && unread !== null ? ` (${unread})` : ""}</Link>)}
      </nav>
      {refreshError && <p className="small-label" role="status">Automatic notification refresh is temporarily unavailable.</p>}
    </>
  );
}
