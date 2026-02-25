"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderLock, Truck, Gauge, Shield, Settings } from "lucide-react";

const NAV_ITEMS = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Document Vault", href: "/vault", icon: FolderLock },
    { label: "Tracking Sync", href: "/tracking", icon: Truck },
    { label: "Safety Buffer", href: "/buffer", icon: Gauge },
    { label: "Security / OpSec", href: "/security", icon: Shield },
];

const SECONDARY_ITEMS = [
    { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <h1>OngezaLimit</h1>
                <p>PayPal Growth Engine</p>
            </div>

            <nav className="sidebar-nav">
                <span className="nav-section-label">Core</span>
                {NAV_ITEMS.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`nav-link ${pathname === item.href ? "active" : ""}`}
                    >
                        <item.icon className="nav-icon" size={20} />
                        {item.label}
                    </Link>
                ))}

                <span className="nav-section-label">System</span>
                {SECONDARY_ITEMS.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`nav-link ${pathname === item.href ? "active" : ""}`}
                    >
                        <item.icon className="nav-icon" size={20} />
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="env-badge">
                    <span className="dot" />
                    Sandbox Mode
                </div>
            </div>
        </aside>
    );
}
