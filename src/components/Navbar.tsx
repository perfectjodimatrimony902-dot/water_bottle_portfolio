import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "@/__compat__/react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Instagram,
  Linkedin,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  X,
  ChevronDown,
  Eye,
  Target,
  Shield,
  User,
  GraduationCap,
  Users,
} from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BrandLogoLink } from "@/components/BrandLogo";
import { addLead } from "@/lib/admin-store";
import { useWebsiteSettings } from "@/hooks/useWebsiteSettings";
import { cn } from "@/lib/utils";
import { MobileMenuProvider } from "@/contexts/MobileMenuContext";


function getSocialLinks(settings: ReturnType<typeof useWebsiteSettings>["settings"]) {
  const phoneClean = "9511785597";
  const whatsappUrl = `https://wa.me/${phoneClean}`;

  return [
    { href: settings.linkedin || "https://linkedin.com", label: "LinkedIn", Icon: Linkedin, className: "bg-[#0A66C2] hover:bg-[#0958a8]" },
    {
      href: settings.instagram || "https://instagram.com",
      label: "Instagram",
      Icon: Instagram,
      className: "bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af]",
    },
    { href: whatsappUrl, label: "WhatsApp", Icon: MessageCircle, className: "bg-[#25D366] hover:bg-[#20bd5a]" },
  ] as const;
}

function getPhoneDisplay(phone: string) { return phone; }
function getPhoneTel(phone: string) { return `tel:${phone.replace(/\D/g, "")}`; }


function QuoteInquiryDialog({
  open,
  onOpenChange,
  initialService,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialService: string;
}) {
  const [sent, setSent] = useState(false);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (!open) return;
    setSent(false);
    setFormKey((k) => k + 1);
  }, [open, initialService]);

  const serviceOptions = useMemo(
    () => ["Mineral Water", "Packaged Drinking Water", "Bulk Water Supply", "Event & Corporate Supply", "Distribution / Dealership", "Other"],
    [],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Get a Quote</DialogTitle>
          <DialogDescription>We will respond within one business day.</DialogDescription>
        </DialogHeader>
        {sent ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center">
            <p className="font-semibold text-emerald-900">Thank you!</p>
            <p className="mt-1 text-sm text-emerald-800">Your enquiry has been received.</p>
          </div>
        ) : (
          <form
            key={formKey}
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              addLead({
                name: String(fd.get("name") ?? ""),
                phone: String(fd.get("phone") ?? ""),
                email: String(fd.get("email") ?? ""),
                company: String(fd.get("company") ?? ""),
                service: String(fd.get("service") ?? initialService),
                message: String(fd.get("message") ?? ""),
              });
              setSent(true);
            }}
          >
            <input name="name" required placeholder="Full name" className="rounded-md border px-3 py-2 text-sm" />
            <input name="phone" required placeholder="Phone" className="rounded-md border px-3 py-2 text-sm" />
            <input name="email" type="email" required placeholder="Email" className="rounded-md border px-3 py-2 text-sm" />
            <select name="service" defaultValue={initialService} className="rounded-md border px-3 py-2 text-sm">
              {serviceOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <textarea name="message" required rows={3} placeholder="Message" className="rounded-md border px-3 py-2 text-sm resize-none" />
            <button type="submit" className="rounded-md bg-[#0752a6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#04356e]">
              Send Enquiry
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}


function syncSiteHeaderHeight(el: HTMLElement) {
  const h = el.offsetHeight;
  document.documentElement.style.setProperty("--site-header-height", `${h}px`);
  return h;
}

export function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { settings } = useWebsiteSettings();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteService, setQuoteService] = useState("Consultation");
  const [scrolled, setScrolled] = useState(false);
  const [mediaDropdownOpen, setMediaDropdownOpen] = useState(false);
  const [mobileMediaOpen, setMobileMediaOpen] = useState(false);
  const [careersDropdownOpen, setCareersDropdownOpen] = useState(false);
  const [mobileCareersOpen, setMobileCareersOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mediaDropdownRef = useRef<HTMLDivElement>(null);
  const careersDropdownRef = useRef<HTMLDivElement>(null);

  const socialLinks = getSocialLinks(settings);
  const phoneDisplay = getPhoneDisplay(settings.phone);
  const phoneTel = getPhoneTel(settings.phone);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const sync = () => syncSiteHeaderHeight(el);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    window.addEventListener("resize", sync);
    return () => { ro.disconnect(); window.removeEventListener("resize", sync); };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ service?: string }>).detail;
      setQuoteService(detail?.service ?? "Consultation");
      setQuoteOpen(true);
    };
    window.addEventListener("khm-open-quote", handler);
    return () => window.removeEventListener("khm-open-quote", handler);
  }, []);

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/";
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  const isCompanyActive = pathname.startsWith("/about");
  const isMediaActive = pathname === "/media-and-resources";

  // Dropdown menu items for Careers
  const careersDropdownItems = [
    { id: "career-opportunities", label: "Career Opportunities" },
    { id: "learn-beyond-work", label: "Learn Beyond Work" },
    { id: "recruitment-process", label: "Recruitment Process" },
  ];

  // Handle careers dropdown item click with smooth scrolling
  const handleCareersDropdownItemClick = (sectionId: string) => {
    setCareersDropdownOpen(false);
    
    if (pathname === "/careers") {
      // Already on Careers page, just scroll
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const navbarHeight = headerRef.current?.offsetHeight || 90;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navbarHeight - 20;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
          
          // Optional: Add highlight animation
          element.classList.add("ring-2", "ring-[#18a5df]", "ring-offset-2");
          setTimeout(() => {
            element.classList.remove("ring-2", "ring-[#18a5df]", "ring-offset-2");
          }, 1500);
        }
      }, 100);
    } else {
      // Navigate to Careers page with hash
      navigate(`/careers#${sectionId}`);
    }
  };

  // Handle media dropdown item click with smooth scrolling
  const handleMediaDropdownItemClick = (sectionId: string) => {
    setMediaDropdownOpen(false);
    
    if (pathname === "/media-and-resources") {
      // Already on Media & Resources page, just scroll
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const navbarHeight = headerRef.current?.offsetHeight || 90;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navbarHeight - 20;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
          
          // Optional: Add highlight animation
          element.classList.add("ring-2", "ring-[#18a5df]", "ring-offset-2");
          setTimeout(() => {
            element.classList.remove("ring-2", "ring-[#18a5df]", "ring-offset-2");
          }, 1500);
        }
      }, 100);
    } else {
      // Navigate to Media & Resources page with hash
      navigate(`/media-and-resources#${sectionId}`);
    }
  };

  // Handle scroll to section when hash is present
  useEffect(() => {
    if (pathname === "/about" && window.location.hash) {
      const sectionId = window.location.hash.replace("#", "");
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const navbarHeight = headerRef.current?.offsetHeight || 90;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navbarHeight - 20;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
          
          // Optional: Add highlight animation
          element.classList.add("ring-2", "ring-[#18a5df]", "ring-offset-2");
          setTimeout(() => {
            element.classList.remove("ring-2", "ring-[#18a5df]", "ring-offset-2");
          }, 1500);
        }
      }, 300);
    }
  }, [pathname]);

  // Handle scroll to careers section when hash is present
  useEffect(() => {
    if (pathname === "/careers" && window.location.hash) {
      const sectionId = window.location.hash.replace("#", "");
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const navbarHeight = headerRef.current?.offsetHeight || 90;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navbarHeight - 20;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
          
          // Optional: Add highlight animation
          element.classList.add("ring-2", "ring-[#18a5df]", "ring-offset-2");
          setTimeout(() => {
            element.classList.remove("ring-2", "ring-[#18a5df]", "ring-offset-2");
          }, 1500);
        }
      }, 300);
    }
  }, [pathname]);

  // Handle scroll to media section when hash is present
  useEffect(() => {
    if (pathname === "/media-and-resources" && window.location.hash) {
      const sectionId = window.location.hash.replace("#", "");
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const navbarHeight = headerRef.current?.offsetHeight || 90;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navbarHeight - 20;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
          
          // Optional: Add highlight animation
          element.classList.add("ring-2", "ring-[#18a5df]", "ring-offset-2");
          setTimeout(() => {
            element.classList.remove("ring-2", "ring-[#18a5df]", "ring-offset-2");
          }, 1500);
        }
      }, 300);
    }
  }, [pathname]);

  // Close dropdown when clicking outside (Media + Careers)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mediaDropdownRef.current && !mediaDropdownRef.current.contains(event.target as Node)) {
        setMediaDropdownOpen(false);
      }
      if (careersDropdownRef.current && !careersDropdownRef.current.contains(event.target as Node)) {
        setCareersDropdownOpen(false);
      }
    };

    if (mediaDropdownOpen || careersDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [mediaDropdownOpen, careersDropdownOpen]);

  const openQuote = useCallback((service: string) => {
    setQuoteService(service);
    setQuoteOpen(true);
  }, []);

  return (
    <MobileMenuProvider isMobileMenuOpen={mobileOpen}>
      <>
      {/* ── Scoped styles for 3D nav effects ── */}
      <style>{`
        /* ── Nav link base ── */
        .nav-link-3d {
          position: relative;
          display: inline-flex;
          align-items: center;
          padding: 8px 18px;
          margin: 24px 3px;
          font-size: 1rem;
          font-weight: 500;
          color: #4a5568;
          border-radius: 6px;
          transition: color 0.2s, background 0.2s, box-shadow 0.2s, transform 0.15s;
          text-decoration: none;
        }
        /* Hover — light preview of the active button */
        .nav-link-3d:hover {
          color: #0752a6;
          background: rgba(7,82,166,0.08);
          transform: translateY(-1px);
        }
        /* Active — full button-style matching Contact Us */
        .nav-link-3d.active {
          color: #fff;
          font-weight: 600;
          background: linear-gradient(135deg, #0752a6 0%, #18a5df 100%);
          box-shadow:
            0 3px 10px rgba(7,82,166,0.35),
            inset 0 1px 0 rgba(255,255,255,0.22),
            inset 0 -1px 0 rgba(0,0,0,0.12);
          transform: none;
        }
        .nav-link-3d.active:hover {
          background: linear-gradient(135deg, #04356e 0%, #0752a6 60%, #18a5df 100%);
          transform: translateY(-1px);
        }

        /* ── CTA Contact Us button ── */
        .cta-btn-3d {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 11px 28px;
          font-size: 0.875rem;
          font-weight: 700;
          color: #fff;
          border-radius: 8px;
          background: linear-gradient(135deg, #04356e 0%, #0752a6 55%, #18a5df 100%);
          border: 1px solid rgba(255,255,255,0.18);
          box-shadow:
            0 4px 15px rgba(7,82,166,0.3),
            inset 0 1px 0 rgba(255,255,255,0.15);
          transition: all 0.2s cubic-bezier(.4,0,.2,1);
          text-decoration: none;
          cursor: pointer;
          outline: none;
          letter-spacing: 0.01em;
        }
        .cta-btn-3d:hover {
          background: linear-gradient(135deg, #0752a6 0%, #0b66c3 50%, #18a5df 100%);
          transform: translateY(-1px);
          box-shadow:
            0 6px 20px rgba(7,82,166,0.38),
            inset 0 1px 0 rgba(255,255,255,0.2);
        }
        .cta-btn-3d:active {
          transform: translateY(1px);
          box-shadow:
            0 2px 6px rgba(4,53,110,0.25),
            inset 0 2px 4px rgba(0,0,0,0.2);
        }
        .cta-btn-3d.active-page {
          background: linear-gradient(135deg, #04356e 0%, #0752a6 100%);
        }

        /* ── Header shell ── */
        .header-3d {
          position: sticky;
          top: 0;
          z-index: 200;
          width: 100%;
          border-top: 3px solid transparent;
          background-image:
            linear-gradient(white, white),
            linear-gradient(90deg, #0752a6 0%, #18a5df 50%, #0752a6 100%);
          background-origin: border-box;
          background-clip: padding-box, border-box;
          transition: background-color 0.35s, box-shadow 0.35s, backdrop-filter 0.35s;
        }
        .header-3d.scrolled {
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          box-shadow:
            0 8px 32px rgba(13,61,92,0.12),
            0 2px 8px rgba(0,0,0,0.06),
            0 0 0 1px rgba(26,82,118,0.06);
        }
      `}</style>

      <header ref={headerRef} className="header-3d">

        {/* ── Main navbar ── */}
        <div
          style={{
            borderBottom: "1px solid rgba(226,232,240,0.8)",
            background: "#FFFFFF",
            boxShadow: "0 2px 12px rgba(13,61,92,0.06), inset 0 -1px 0 rgba(226,232,240,0.6)",
          }}
        >
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 lg:px-8 min-h-[54px] sm:min-h-[68px] lg:min-h-[76px] py-1.5 sm:py-0">

            {/* Logo — floats clean, no card wrapper */}
            <div className="flex min-w-0 flex-1 items-center gap-6 lg:gap-10">
              <BrandLogoLink
                imageClassName="h-8 w-auto max-w-[110px] object-contain sm:h-12 sm:max-w-[180px] lg:h-14 lg:max-w-[200px] transition-transform duration-200 hover:scale-[1.03]"
              />

              {/* Desktop nav links */}
              <nav className="hidden flex-wrap items-center lg:flex" aria-label="Main">
                <Link
                  to="/"
                  className={cn("nav-link-3d", pathname === "/" && "active")}
                >
                  Home
                </Link>
                
                <Link
                  to="/about"
                  className={cn("nav-link-3d", isCompanyActive && "active")}
                >
                  About Us
                </Link>
                
                <Link
                  to="/our-services"
                  className={cn("nav-link-3d", isActive("/our-services") && "active")}
                >
                  Our Services
                </Link>
                <Link
                  to="/projects"
                  className={cn("nav-link-3d", isActive("/projects") && "active")}
                >
                  Projects
                </Link>
                <div className="relative" ref={mediaDropdownRef}>
                  <button
                    className={cn("nav-link-3d", isMediaActive && "active")}
                    onClick={() => {
                      navigate("/media-and-resources");
                      setMediaDropdownOpen(true);
                    }}
                    onMouseEnter={() => setMediaDropdownOpen(true)}
                    aria-expanded={mediaDropdownOpen}
                    aria-haspopup="true"
                  >
                    Media & Resources
                  </button>

                  <AnimatePresence>
                    {mediaDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute left-0 top-full mt-2 min-w-[220px] rounded-[14px] bg-white shadow-[0_10px_40px_rgba(13,61,92,0.15)] border border-[#E5E7EB] p-2 z-50"
                        onMouseLeave={() => setMediaDropdownOpen(false)}
                      >
                        <button onClick={() => handleMediaDropdownItemClick("gallery")} className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 hover:bg-[#e8f3ff] hover:text-[#0752a6] group">
                          <ChevronDown className="h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:text-[#18a5df]" />
                          <span>Gallery</span>
                        </button>
                        <button onClick={() => handleMediaDropdownItemClick("media")} className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 hover:bg-[#e8f3ff] hover:text-[#0752a6] group">
                          <ChevronDown className="h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:text-[#18a5df]" />
                          <span>Media</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <Link
                  to="/blog"
                  className={cn("nav-link-3d", isActive("/blog") && "active")}
                >
                  Blog
                </Link>
                
                {/* Careers with Dropdown */}
                <div className="relative" ref={careersDropdownRef}>
                  <button
                    className={cn(
                      "nav-link-3d",
                      isActive("/careers") && "active"
                    )}
                    onClick={() => {
                      navigate("/careers");
                      setCareersDropdownOpen(true);
                    }}
                    onMouseEnter={() => setCareersDropdownOpen(true)}
                    aria-expanded={careersDropdownOpen}
                    aria-haspopup="true"
                  >
                    Careers
                  </button>
                  
                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {careersDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="absolute left-0 top-full mt-2 min-w-[280px] rounded-[12px] bg-white shadow-[0_10px_40px_rgba(13,61,92,0.15)] border border-[#E5E7EB] p-3 z-50"
                        onMouseLeave={() => setCareersDropdownOpen(false)}
                      >
                        {careersDropdownItems.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => handleCareersDropdownItemClick(item.id)}
                            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition-all duration-200 hover:bg-[#e8f3ff] hover:text-[#0752a6] group"
                          >
                            <ChevronDown className="h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:rotate-0 group-hover:text-[#18a5df]" />
                            <span className="text-sm font-medium text-gray-700 group-hover:text-[#04356e]">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </nav>
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:flex items-center gap-3">
              <Link
                to="/brand-your-bottle"
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border border-[#0752a6]/25 bg-[#e8f3ff] px-5 py-2.5 text-sm font-bold text-[#04356e] whitespace-nowrap transition-all hover:bg-[#18a5df] hover:text-white hover:border-[#18a5df]",
                  isActive("/brand-your-bottle") && "bg-[#0752a6] text-white border-[#0752a6]"
                )}
              >
                Brand your bottle
              </Link>
              <Link
                to="/contact"
                className={cn("cta-btn-3d whitespace-nowrap", isActive("/contact") && "active-page")}
              >
                Contact Us
              </Link>
            </div>

            {/* Mobile controls */}
            <div className="flex items-center gap-2 lg:hidden">
              <a
                href={phoneTel}
                className="grid h-9 w-9 place-items-center rounded-lg text-[#0752a6] hover:bg-[#0752a6]/5 transition-colors"
                aria-label="Call"
              >
                <Phone className="h-5 w-5" />
              </a>
              <button
                type="button"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
                className="grid h-10 w-10 place-items-center rounded-xl text-[#0752a6] transition-all hover:bg-[#0752a6]/8"
                style={{
                  background: "rgba(26,82,118,0.06)",
                  border: "1px solid rgba(26,82,118,0.12)",
                  boxShadow: "0 1px 3px rgba(13,61,92,0.1), inset 0 1px 0 rgba(255,255,255,0.5)",
                }}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile drawer ── */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] lg:hidden">
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-hidden />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.25 }}
                className="absolute right-0 top-0 flex h-full w-full flex-col shadow-2xl"
                style={{
                  background: "linear-gradient(160deg, #f8fafc 0%, #ffffff 100%)",
                }}
              >
                {/* Drawer header */}
                <div
                  className="flex items-center justify-between px-5 py-4"
                  style={{ borderBottom: "1px solid rgba(26,82,118,0.08)", background: "rgba(255,255,255,0.9)" }}
                >
                  <BrandLogoLink
                    imageClassName="h-8 w-auto max-w-[120px] object-contain"
                    onClick={() => setMobileOpen(false)}
                  />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="grid h-9 w-9 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Drawer links */}
                <div className="flex-1 overflow-y-auto py-2">
                  <MobileNavLink to="/" label="Home" onNavigate={() => setMobileOpen(false)} active={isActive("/")} />
                  
                  <MobileNavLink to="/about" label="About Us" onNavigate={() => setMobileOpen(false)} active={isCompanyActive} />
                  
                  <MobileNavLink to="/our-services" label="Our Services" onNavigate={() => setMobileOpen(false)} active={isActive("/our-services")} />
                  <MobileNavLink to="/projects" label="Projects" onNavigate={() => setMobileOpen(false)} active={isActive("/projects")} />
                  <div className="px-4 py-2">
                    <button
                      onClick={() => { navigate("/media-and-resources"); setMobileMediaOpen(!mobileMediaOpen); }}
                      className={cn(
                        "flex w-full items-center justify-between px-5 py-4 text-sm font-medium transition-all duration-200 rounded-xl",
                        isMediaActive ? "text-[#0752a6] font-semibold bg-white shadow-md" : "text-gray-700 hover:text-[#0752a6] hover:bg-white hover:shadow-md"
                      )}
                      style={
                        isMediaActive
                          ? { borderLeft: "4px solid #0752a6" }
                          : { borderLeft: "4px solid transparent" }
                      }
                    >
                      <span>Media & Resources</span>
                      <ChevronDown className={cn("h-4 w-4 text-gray-600 transition-transform duration-200", mobileMediaOpen && "rotate-180")} />
                    </button>

                    <AnimatePresence>
                      {mobileMediaOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.18, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="py-2 pl-4 space-y-2">
                            <Link to="/media-and-resources#gallery" onClick={() => { setMobileOpen(false); setMobileMediaOpen(false); handleMediaDropdownItemClick("gallery"); }} className="flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-all duration-200 hover:bg-white hover:shadow-md group">
                              <ChevronDown className="h-4 w-4 text-gray-600 transition-transform duration-200 group-hover:text-[#18a5df]" />
                              <span className="text-sm font-medium text-gray-700 group-hover:text-[#04356e]">Gallery</span>
                            </Link>
                            <Link to="/media-and-resources#media" onClick={() => { setMobileOpen(false); setMobileMediaOpen(false); handleMediaDropdownItemClick("media"); }} className="flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-all duration-200 hover:bg-white hover:shadow-md group">
                              <ChevronDown className="h-4 w-4 text-gray-600 transition-transform duration-200 group-hover:text-[#18a5df]" />
                              <span className="text-sm font-medium text-gray-700 group-hover:text-[#04356e]">Media</span>
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <MobileNavLink to="/blog" label="Blog" onNavigate={() => setMobileOpen(false)} active={isActive("/blog")} />
                  
                  {/* Careers with Accordion */}
                  <div className="px-4 py-2">
                    <button
                      onClick={() => {
                        navigate("/careers");
                        setMobileCareersOpen(!mobileCareersOpen);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between px-5 py-4 text-sm font-medium transition-all duration-200 rounded-xl",
                        isActive("/careers") ? "text-[#0752a6] font-semibold bg-white shadow-md" : "text-gray-700 hover:text-[#0752a6] hover:bg-white hover:shadow-md"
                      )}
                      style={
                        isActive("/careers")
                          ? { borderLeft: "4px solid #0752a6" }
                          : { borderLeft: "4px solid transparent" }
                      }
                    >
                      <span>Careers</span>
                      <ChevronDown className={cn("h-4 w-4 text-gray-600 transition-transform duration-200", mobileCareersOpen && "rotate-180")} />
                    </button>
                    
                    <AnimatePresence>
                      {mobileCareersOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="py-2 pl-4 space-y-2">
                            {careersDropdownItems.map((item) => (
                              <Link
                                key={item.id}
                                to={`/careers#${item.id}`}
                                onClick={() => {
                                  setMobileOpen(false);
                                  setMobileCareersOpen(false);
                                  handleCareersDropdownItemClick(item.id);
                                }}
                                className="flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-all duration-200 hover:bg-white hover:shadow-md group"
                              >
                                <ChevronDown className="h-4 w-4 text-gray-600 transition-transform duration-200 group-hover:text-[#18a5df]" />
                                <span className="text-sm font-medium text-gray-700 group-hover:text-[#04356e]">
                                  {item.label}
                                </span>
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  <MobileNavLink to="/brand-your-bottle" label="Brand your bottle" onNavigate={() => setMobileOpen(false)} active={isActive("/brand-your-bottle")} />
                  <MobileNavLink to="/contact" label="Contact Us" onNavigate={() => setMobileOpen(false)} active={isActive("/contact")} cta />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <QuoteInquiryDialog open={quoteOpen} onOpenChange={setQuoteOpen} initialService={quoteService} />
      </header>
      </>
    </MobileMenuProvider>
  );
}

function MobileNavLink({
  to,
  label,
  onNavigate,
  active,
  cta = false,
}: {
  to: string;
  label: string;
  onNavigate: () => void;
  active: boolean;
  cta?: boolean;
}) {
  return (
    <div className="px-4 py-2">
      <Link
        to={to}
        onClick={onNavigate}
        className={cn(
          "block px-5 py-4 text-sm font-medium transition-all duration-200 rounded-xl",
          cta
            ? "text-white text-center"
            : "text-gray-700 hover:text-[#0752a6] hover:bg-white hover:shadow-md",
          active && !cta && "text-[#0752a6] font-semibold bg-white shadow-md",
        )}
        style={
          cta
            ? {
                background: "linear-gradient(135deg, #0752a6 0%, #04356e 100%)",
                boxShadow: "0 4px 14px rgba(13,61,92,0.4), inset 0 1px 0 rgba(255,255,255,0.18)",
              }
            : active
            ? { borderLeft: "4px solid #0752a6" }
            : { borderLeft: "4px solid transparent" }
        }
      >
        {label}
      </Link>
    </div>
  );
}
