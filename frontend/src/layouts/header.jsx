import { NavLink } from "react-router";
import { AppLogo } from "../components/ui/app-logo";
import { LanguageSwitcher } from "../components/ui/language";

export function CustomNavbar({
    sidebarOpen, onOpenSidebar, onCloseSidebar,
    lang, onLang
}) {
    return (
        <header className="rf-navbar">
            <nav
             className="is-flex is-align-items-center is-justify-content-space-between"
             style={{ minHeight: '3.5rem', width: '100%' }}
             role="navigation"
             aria-label="main navigation"
            >
            {/* Left: Mobile Sandwich + Brand Logo */}
                <div className="is-flex is-align-items-center" style={{ gap: '0.5rem' }}>
                    <button type="button"
                     aria-label="Toggle navigation menu"
                     aria-expanded={sidebarOpen}
                     onClick={() => onOpenSidebar((prev) => !prev)}
                     className={`navbar-burger is-hidden-desktop ml-0 ${sidebarOpen ? 'is-active' : ''}`}
                     style={{ borderRadius: '8px' }}
                    >
                        <span aria-hidden="true" />
                        <span aria-hidden="true" />
                        <span aria-hidden="true" />
                        <span aria-hidden="true" />
                    </button>

                    <NavLink to="/"
                     onClick={onCloseSidebar}
                     className="is-flex is-align-items-center px-2 py-1"
                     style={{ textDecoration: 'none' }}
                    >
                        <AppLogo />
                    </NavLink>
                </div>

                {/* Right: Language Switcher */}
                <div className="is-flex is-align-items-center pr-2">
                    <LanguageSwitcher lang={lang} onChange={onLang} />
                </div>
            </nav>
        </header>
    );
}
