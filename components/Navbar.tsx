"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard,
  Home,
  BookOpen,
  LogOut,
  Menu,
  X,
  Info,
  Mail,
  Briefcase,
  Layers,
  Moon,
  Sun,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, logout, openAuthModal } = useAuth();
  const { enrollments } = useData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("eduvoxpro-theme");
    const dark = savedTheme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    setIsDark(dark);
  }, []);

  const toggleTheme = () => {
    const nextIsDark = !isDark;
    document.documentElement.dataset.theme = nextIsDark ? "dark" : "light";
    document.documentElement.style.colorScheme = nextIsDark ? "dark" : "light";
    window.localStorage.setItem("eduvoxpro-theme", nextIsDark ? "dark" : "light");
    setIsDark(nextIsDark);
  };

  const isActive = (path: string) =>
    pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));

  const themeToggle = (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle shrink-0"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-700" />}
    </button>
  );

  const linkClass = (active: boolean) =>
    `px-2.5 xl:px-3.5 py-2 rounded-xl text-xs xl:text-sm font-semibold inline-flex items-center gap-1.5 transition-all duration-200 whitespace-nowrap ${
      active
        ? "bg-accent-soft text-accent border border-accent/30 shadow-gloss-sm"
        : "text-ink-muted hover:text-ink hover:bg-surface-alt border border-transparent"
    }`;

  return (
    <header className="gloss-nav sticky top-0 z-40 w-full print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-4">
        {/* Restored Original EduVoxPro Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          aria-label="EduVoxPro home"
        >
          <div className="relative rounded-xl p-[2px] bg-gradient-to-br from-sky-400 via-cyan-300 to-emerald-400 shadow-gloss-sm group-hover:scale-105 transition-transform duration-200">
            <Image
              src="/eduvoxpro-mark.svg"
              alt="EduVoxPro Logo"
              width={36}
              height={36}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] block"
              priority
            />
          </div>
          <div className="leading-tight">
            <span className="font-extrabold text-lg tracking-tight text-ink">
              EduVox<span className="text-accent">Pro</span>
            </span>
            <p className="text-[10px] font-mono font-semibold uppercase tracking-[0.12em] text-ink-subtle hidden sm:block">
              Engineering Certifications
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={linkClass(isActive("/"))}>
            <Home className="w-4 h-4" /> Home
          </Link>

          {user && (
            <Link
              href="/dashboard"
              aria-current={isActive("/dashboard") ? "page" : undefined}
              className={linkClass(isActive("/dashboard"))}
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
              {enrollments.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-success-soft text-success border border-success/30">
                  {enrollments.length}
                </span>
              )}
            </Link>
          )}

          <Link href="/courses" aria-current={isActive("/courses") ? "page" : undefined} className={linkClass(isActive("/courses"))}>
            <BookOpen className="w-4 h-4" /> Courses
          </Link>
          <Link href="/services" aria-current={isActive("/services") ? "page" : undefined} className={linkClass(isActive("/services"))}>
            <Layers className="w-4 h-4" /> Services
          </Link>
          <Link href="/careers" aria-current={isActive("/careers") ? "page" : undefined} className={linkClass(isActive("/careers"))}>
            <Briefcase className="w-4 h-4" /> Careers
          </Link>
          <Link href="/about" aria-current={isActive("/about") ? "page" : undefined} className={linkClass(isActive("/about"))}>
            <Info className="w-4 h-4" /> About
          </Link>
          <Link href="/contact" aria-current={isActive("/contact") ? "page" : undefined} className={linkClass(isActive("/contact"))}>
            <Mail className="w-4 h-4" /> Contact
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {themeToggle}
          {user ? (
            <div className="flex items-center gap-2">
              <div className="gloss-badge px-3 py-1.5 gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-500 to-emerald-500 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
                  {user.fullName ? user.fullName[0].toUpperCase() : "U"}
                </div>
                <div className="text-left leading-tight">
                  <div className="text-xs font-bold text-ink truncate max-w-[115px]">
                    {user.fullName || "Learner"}
                  </div>
                  <div className="text-[10px] text-ink-subtle font-mono truncate max-w-[115px]">
                    {user.email}
                  </div>
                </div>
              </div>
              <button
                onClick={() => logout()}
                title="Sign out"
                aria-label="Sign out"
                className="theme-toggle hover:!text-red-600 hover:!border-red-400"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAuthModal("login")}
                className="gloss-btn-secondary px-4 py-2 text-sm"
              >
                Sign in
              </button>
              <button
                onClick={() => openAuthModal("signup")}
                className="gloss-btn-primary px-4 py-2 text-sm"
              >
                <span>Get started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="lg:hidden flex items-center gap-2">
          {themeToggle}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="theme-toggle"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border bg-surface/98 backdrop-blur-xl px-4 py-4 space-y-1.5 shadow-gloss-lg">
          <Link href="/" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${isActive("/") ? "bg-accent-soft text-accent" : "text-ink hover:bg-surface-alt"}`}>
            <Home className="w-4 h-4" /> Home
          </Link>
          {user && (
            <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${isActive("/dashboard") ? "bg-accent-soft text-accent" : "text-ink hover:bg-surface-alt"}`}>
              <LayoutDashboard className="w-4 h-4" /> Dashboard
              {enrollments.length > 0 && (
                <span className="ml-auto px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-success-soft text-success">
                  {enrollments.length}
                </span>
              )}
            </Link>
          )}
          <Link href="/courses" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${isActive("/courses") ? "bg-accent-soft text-accent" : "text-ink hover:bg-surface-alt"}`}>
            <BookOpen className="w-4 h-4" /> Courses
          </Link>
          <Link href="/services" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${isActive("/services") ? "bg-accent-soft text-accent" : "text-ink hover:bg-surface-alt"}`}>
            <Layers className="w-4 h-4" /> Services
          </Link>
          <Link href="/careers" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${isActive("/careers") ? "bg-accent-soft text-accent" : "text-ink hover:bg-surface-alt"}`}>
            <Briefcase className="w-4 h-4" /> Careers
          </Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${isActive("/about") ? "bg-accent-soft text-accent" : "text-ink hover:bg-surface-alt"}`}>
            <Info className="w-4 h-4" /> About
          </Link>
          <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${isActive("/contact") ? "bg-accent-soft text-accent" : "text-ink hover:bg-surface-alt"}`}>
            <Mail className="w-4 h-4" /> Contact
          </Link>

          {user ? (
            <div className="pt-3 mt-2 border-t border-border flex items-center justify-between gap-3">
              <span className="text-xs text-ink-muted font-mono truncate">{user.email}</span>
              <button
                onClick={() => { logout(); setMobileMenuOpen(false); }}
                className="gloss-btn-secondary text-xs px-3 py-1.5"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="pt-3 mt-2 border-t border-border grid grid-cols-2 gap-2.5">
              <button
                onClick={() => { openAuthModal("login"); setMobileMenuOpen(false); }}
                className="gloss-btn-secondary py-2.5 text-sm"
              >
                Sign in
              </button>
              <button
                onClick={() => { openAuthModal("signup"); setMobileMenuOpen(false); }}
                className="gloss-btn-primary py-2.5 text-sm"
              >
                Get started
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
