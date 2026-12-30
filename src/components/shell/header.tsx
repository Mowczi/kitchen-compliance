import type { Organization, UserProfile } from "@/lib/types";
import { signOut } from "@/app/login/actions";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { translations, type Language } from "@/lib/i18n";

type HeaderProps = {
  organization: Organization;
  user: UserProfile;
  lang?: Language;
  onOpenMenu: () => void;
};

export function Header({ organization, user, lang = 'en', onOpenMenu }: HeaderProps) {
  const t = translations[lang];
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-line bg-card/90 px-3 backdrop-blur sm:gap-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink hover:bg-canvas lg:hidden"
          onClick={onOpenMenu}
          aria-label="Open navigation"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <div className="hidden min-w-0 sm:block">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Organization</p>
          <p className="truncate text-sm font-semibold text-ink">{organization.name}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <LanguageSwitcher currentLang={lang} />
        <div className="hidden text-right lg:block">
          <p className="text-sm font-medium text-ink">{user.name}</p>
          <p className="text-xs text-muted">{t.role}</p>
        </div>
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white"
          aria-hidden
        >
          {user.initials}
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-canvas hover:text-ink sm:px-3"
          >
            Log out
          </button>
        </form>
      </div>
    </header>
  );
}
