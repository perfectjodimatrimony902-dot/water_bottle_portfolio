import { Link } from "@/__compat__/react-router-dom";
import {
  Mail,
  MapPin,
  Phone,
  Linkedin,
  Instagram,
  MessageCircle,
  Youtube,
  Hash,
} from "lucide-react";
import { BrandLogoLink } from "@/components/BrandLogo";
import { useWebsiteSettings } from "@/hooks/useWebsiteSettings";

const QUICK_LINKS = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/projects", "Projects"],
  ["/media-and-resources", "Media & Resources"],
  ["/blog", "Blog"],
  ["/careers", "Careers"],
  ["/contact", "Contact Us"],
] as const;

export function Footer() {
  const { settings } = useWebsiteSettings();

  // Parse phone numbers from settings.phone string
  const phoneNumbers = settings.phone.split(',').map(p => p.trim()).filter(p => p);

  const SOCIAL = [
    { Icon: Linkedin, href: settings.linkedin || "https://linkedin.com", label: "LinkedIn" },
    { Icon: Instagram, href: settings.instagram || "https://instagram.com", label: "Instagram" },
    // { Icon: Youtube, href: settings.youtube || "https://youtube.com", label: "YouTube" },
  ] as const;

  console.log('[Footer] Settings received:', settings);

  return (
    <footer className="relative overflow-hidden mt-0 bg-[#04356e] text-white border-t-4 border-[#18a5df]">
      <img
        src="/images/magazine-watertoday_2020-06_88fdc963-00d3-44a1-b1db-324422c81aca_Bottle_water_Haryana.avif"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(4, 34, 74, 0.88) 0%, rgba(4, 53, 110, 0.76) 52%, rgba(7, 23, 48, 0.88) 100%)",
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto max-w-[1400px] gap-8 sm:gap-10 px-5 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-1">
          <BrandLogoLink imageClassName="h-14 sm:h-16 w-auto max-w-[280px] sm:max-w-[300px]" withBackground />
          <p className="mt-4 max-w-[460px] text-sm leading-relaxed text-white/75">
            {settings.tagline}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {SOCIAL.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#18a5df] hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
            <span
              role="img"
              aria-label="WhatsApp (number not configured)"
              title="WhatsApp number not configured"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white"
            >
              <MessageCircle className="h-4 w-4" />
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#4bc4f0]">Quick Links</h4>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-white/80">
            {QUICK_LINKS.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="hover:text-[#4bc4f0] transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#4bc4f0]">Contact Us</h4>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4bc4f0]" />
              <span>{settings.address}</span>
            </li>
            {phoneNumbers.map((phone, index) => (
              <li key={index} className="flex gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#4bc4f0]" />
                <a href={`tel:${phone.replace(/\D/g, '')}`} className="hover:text-[#4bc4f0]">
                  {phone}
                </a>
              </li>
            ))}
            <li className="flex gap-3">
              <Mail className="h-4 w-4 shrink-0 text-[#4bc4f0]" />
              <a href={`mailto:${settings.email}`} className="hover:text-[#4bc4f0]">
                {settings.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="relative z-10 border-t border-white/15">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-2 px-5 sm:px-6 lg:px-8 pt-4 pb-20 sm:py-5 text-center text-xs text-white/55 sm:flex-row">
          <p className="sm:flex-1 sm:text-left">© {new Date().getFullYear()} {settings.companyName}. All rights reserved.</p>

          <p className="sm:flex-1 text-center">
            Designed &amp; Developed by&nbsp;
            <a
              href="https://www.al-mawa.international/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/75 hover:text-white hover:font-bold transition-colors"
            >
              Al-Mawa International
            </a>
          </p>

          <p className="sm:flex-1 sm:text-right whitespace-pre-line">{settings.footerNote}</p>
        </div>
      </div>
    </footer>
  );
}