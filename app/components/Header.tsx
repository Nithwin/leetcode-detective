'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Menu, X } from 'lucide-react';
import Logo from './Logo';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/detect', label: 'Detect' },
    { href: '/#how-it-works', label: 'How It Works' },
    { href: '/#features', label: 'Features' },
    { href: '/#faq', label: 'FAQ' },
  ];

  return (
    <header className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 w-[calc(100%-2rem)] max-w-4xl`}>
      <div className={`flex items-center justify-between px-5 h-14 rounded-full transition-all duration-500
        ${scrolled
          ? 'bg-[#0e0808]/90 border border-[#dc2626]/10 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_0_1px_rgba(220,38,38,0.06)] backdrop-blur-3xl'
          : 'bg-[#0e0808]/60 border border-white/[0.04] backdrop-blur-2xl'
        }`}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 no-underline group">
          <Logo size={28} />
          <span className="text-sm font-semibold tracking-tight text-white/80 group-hover:text-white transition-colors hidden sm:inline">
            LeetDetective
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-0.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all duration-200 no-underline
                ${pathname === link.href
                  ? 'text-[#ef4444] bg-[#ef4444]/[0.1]'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04]'
                }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/detect"
            className="ml-2 px-4 py-1.5 rounded-full text-[12px] font-semibold no-underline flex items-center gap-1.5
              bg-gradient-to-r from-[#dc2626] to-[#ef4444] text-white
              transition-all duration-300 hover:shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:-translate-y-px"
          >
            <Search size={12} strokeWidth={2.5} />
            Scan
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] text-white/60 cursor-pointer"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`md:hidden mt-2 rounded-2xl border border-white/[0.06] bg-[#0e0808]/95 backdrop-blur-2xl overflow-hidden transition-all duration-300
          ${mobileOpen ? 'max-h-96 opacity-100 p-4' : 'max-h-0 opacity-0 p-0'}`}
      >
        <nav className="flex flex-col gap-0.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium no-underline transition-colors
                ${pathname === link.href
                  ? 'text-[#ef4444] bg-[#ef4444]/[0.08]'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04]'
                }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/detect"
            onClick={() => setMobileOpen(false)}
            className="mt-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-center no-underline flex items-center justify-center gap-2
              bg-gradient-to-r from-[#dc2626] to-[#ef4444] text-white"
          >
            <Search size={14} strokeWidth={2.5} />
            Start Scan
          </Link>
        </nav>
      </div>
    </header>
  );
}
