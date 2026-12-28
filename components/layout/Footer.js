import Wordmark from "@/components/brand/Wordmark";
import { NAV } from "@/lib/content";

export default function Footer() {
  return (
    <footer className="on-ink bg-ink text-white">
      <div className="shell flex flex-col gap-12 py-14 md:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-3">
            <Wordmark onInk className="text-4xl" />
            <p className="text-[15px] text-line-strong">Work, handled by your agent.</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 sm:-mx-3 sm:flex">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex h-11 items-center sm:px-3 text-[15px] text-line-strong transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-2 border-t border-white/15 pt-6 text-[13px] leading-5 text-line-strong md:flex-row md:justify-between md:gap-8">
          <p>© {new Date().getFullYear()} giggon.ai</p>
          <p>People, businesses, shifts and pay rates shown on this page are examples.</p>
        </div>
      </div>
    </footer>
  );
}
