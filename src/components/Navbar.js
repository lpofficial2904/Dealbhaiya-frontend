import { cn, navigate } from "../lib";
import { useEffect, useId, useRef, useState } from "react";
import Icon from "./Icon";

import Modal from "./Modal";
import useWebsite from "../hooks/useWebsite";
import SiteLink from "./SiteLink";
import LocationSelector from "./LocationSelector";
import { uiClasses } from "../tailwindClasses";
import { navigationAccountTypes } from "../accountTypes";

export function Brand({ horizontal = false }) {
  const { site } = useWebsite();
  return (
    <a
      href="/"
      className={cn(
        `brand ${uiClasses.linkBase} ${navbarClasses.brand}`,
        horizontal && "brand-navbar",
      )}
      onClick={(e) => {
        e.preventDefault();
        navigate("/");
      }}
      aria-label={site.brand.name + " home"}
    >
      <img
        className={
          horizontal
            ? navbarClasses.logoLockup
            : `brand-logo ${navbarClasses.brandLogo}`
        }
        src={site.brand.logoUrl || "/dealbhaiya-saathi-logo.png"}
        alt={site.brand.name}
        width="2172"
        height="724"
        decoding="async"
      />
    </a>
  );
}
export default function Navbar({
  home = false,
  savedCount,
  user,
  onAuth,
  onPost,
  onLogout,
}) {
  const { site, path: currentPath } = useWebsite();
  const [open, setOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const go = (path) => {
    navigate(path);
    setOpen(false);
  };
  const mobileGo = (path) => {
    setMobileMenu(false);
    go(path);
  };

  return (
    <>
      <header
        className={
          home
            ? `site-header site-header-home ${navbarClasses.headerHome}`
            : `site-header ${navbarClasses.header}`
        }
      >
        <div className={`nav-wrap ${navbarClasses.wrap}`}>
          <Brand horizontal />
          <nav
            className={cn(`main-nav ${navbarClasses.links}`, open && "open")}
            aria-label="Main navigation"
          >
            {site.navigation.slice(0, 4).map((item) =>
              navigationItem(item, {
                user,
                onAuth,
                onPost,
                closeMenu: () => setOpen(false),
              }),
            )}
            {site.navigation.length > 4 && (
              <details className={`nav-more ${navbarClasses.more}`}>
                <summary className="focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]">
                  More <Icon name="chevron" size={13} />
                </summary>
                <div>
                  {site.navigation.slice(4).map((item) =>
                    navigationItem(item, {
                      user,
                      onAuth,
                      onPost,
                      closeMenu: (event) => {
                        event.currentTarget
                          .closest("details")
                          ?.removeAttribute("open");
                        setOpen(false);
                      },
                    }),
                  )}
                </div>
              </details>
            )}
          </nav>
          <div className={`nav-actions ${navbarClasses.actions}`}>
            <LocationSelector />
            <button
              className={`saved-nav ${navbarClasses.saved}`}
              onClick={() => go("/saved")}
              aria-label={`Saved properties (${savedCount})`}
            >
              <Icon name="heart" />
              <span>Saved{savedCount > 0 && ` (${savedCount})`}</span>
            </button>
            {user ? (
              <UserProfileDropdown user={user} onLogout={onLogout} />
            ) : (
              <button
                className={`login-button ${navbarClasses.account}`}
                onClick={onAuth}
              >
                <Icon name="user" size={21} />
                <span>Login</span>
              </button>
            )}
            <button
              className={`button button-small post-nav ${navbarClasses.post}`}
              onClick={onPost}
            >
              Post property{" "}
              <span className="free-label text-[9px] tracking-[0.04em] bg-[#d8fbe7] bg-none text-[#046c43] py-[3px] px-[5px] rounded-[3px] font-extrabold">
                FREE
              </span>
            </button>
            <button
              className={`icon-button mobile-menu ${navbarClasses.menuToggle}`}
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label="Toggle navigation"
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      {home && (
        <nav
          className={`mobile-quick-nav ${navbarClasses.mobileQuickNav}`}
          aria-label="Property shortcuts"
        >
          {[
            ["home", "Buy", "/properties?purpose=buy"],
            ["key", "Rent", "/properties?purpose=rent"],
            ["building", "Projects", "/properties?project=true"],
            ["shield", "Guides", "/guides"],
            ["building", "Commercial", "/properties?type=Commercial"],
            ["area", "Plots / Land", "/properties?type=Plot"],
          ].map(([icon, label, path]) => (
            <a
              key={label}
              href={path}
              onClick={(e) => {
                e.preventDefault();
                mobileGo(path);
              }}
              className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
            >
              <span>
                <Icon name={icon} size={26} />
              </span>
              {label}
            </a>
          ))}
        </nav>
      )}
      <nav
        className={`mobile-bottom-nav ${navbarClasses.mobileBottomNav}`}
        aria-label="Mobile navigation"
      >
        <a
          href="/"
          aria-current={home ? "page" : undefined}
          onClick={(e) => {
            e.preventDefault();
            mobileGo("/");
          }}
          className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
        >
          <Icon name="home" />
          <span>Home</span>
        </a>
        <a
          href="/properties"
          aria-current={currentPath === "/properties" ? "page" : undefined}
          onClick={(e) => {
            e.preventDefault();
            mobileGo("/properties");
          }}
          className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
        >
          <Icon name="search" />
          <span>Search</span>
        </a>
        <button onClick={onPost} className={uiClasses.buttonReset}>
          <span className={`mobile-sell-icon ${navbarClasses.mobileSellIcon}`}>
            <Icon name="tag" />
            <small>FREE</small>
          </span>
          <span>Sell/Rent</span>
        </button>
        <a
          href="/properties?project=true"
          onClick={(e) => {
            e.preventDefault();
            mobileGo("/properties?project=true");
          }}
          className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
        >
          <Icon name="building" />
          <span>Projects</span>
        </a>
        <a
          href="/saved"
          aria-current={currentPath === "/saved" ? "page" : undefined}
          onClick={(e) => {
            e.preventDefault();
            mobileGo("/saved");
          }}
          className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
        >
          <Icon name="heart" />
          <span>Saved{savedCount > 0 ? ` (${savedCount})` : ""}</span>
        </a>
        <button
          aria-expanded={mobileMenu}
          aria-haspopup="dialog"
          onClick={() => setMobileMenu(true)}
          className={uiClasses.buttonReset}
        >
          <Icon name="menu" />
          <span>Menu</span>
        </button>
      </nav>
      {mobileMenu && <NavigationMenu onClose={() => setMobileMenu(false)} />}
    </>
  );
}

function UserProfileDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div
      ref={container}
      className="relative max-[721px]:hidden"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={`login-button ${navbarClasses.account}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${user.name}, profile options`}
        onClick={() => setOpen(!open)}
      >
        <Icon name="user" size={19} />
        <span>{user.name.split(" ")[0]}</span>
        <Icon name="chevron" size={13} />
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute right-0 top-full z-50 mt-3 w-60 rounded-2xl border border-[#e7dfd1] bg-white p-2 text-[#102d40] shadow-[0_16px_48px_rgba(16,45,64,0.16)]"
        >
          <div className="mb-1 border-b border-[#eee8de] px-3 py-3">
            <p className="m-0 truncate text-sm font-semibold">{user.name}</p>
            <p className="m-0 mt-1 truncate text-xs text-[#708295]">
              {user.email}
            </p>
          </div>
          <a
            href="/account"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-inherit no-underline hover:bg-[#faf6ee] focus-visible:outline-2 focus-visible:outline-[#b68c48]"
            onClick={(event) => {
              event.preventDefault();
              setOpen(false);
              navigate("/account");
            }}
          >
            <Icon name="user" size={18} /> My profile
          </a>
          <button
            type="button"
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent px-3 py-3 text-left text-sm font-medium text-[#a33e32] hover:bg-[#fff3ef] focus-visible:outline-2 focus-visible:outline-[#b68c48]"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <Icon name="logout" size={18} /> Logout
          </button>
        </div>
      )}
    </div>
  );
}

export function NavigationMenu({ onClose }) {
  const {
    site,
    user,
    saved,
    openAuth: onAuth,
    postProperty: onPost,
    logout: onLogout,
  } = useWebsite();
  const savedCount = saved.length;
  function mobileGo(path) {
    onClose();
    navigate(path);
  }

  return (
    <Modal title="Explore DealBhaiya" onClose={onClose}>
      <div className={`mobile-menu-links ${navbarClasses.mobileMenuLinks}`}>
        <p className="m-0 leading-[1.7]">
          {user
            ? `Hello, ${user.name.split(" ")[0]}`
            : "Your property journey starts here."}
        </p>
        <div
          className={`mobile-menu-site-links ${navbarClasses.mobileMenuSiteLinks}`}
        >
          {site.navigation.map((item) =>
            navigationItem(item, {
              user,
              onAuth,
              onPost,
              closeMenu: onClose,
              showIcon: true,
            }),
          )}
        </div>
        <button
          onClick={() => {
            onClose();
            user ? navigate("/account") : onAuth();
          }}
          className={uiClasses.buttonReset}
        >
          <Icon name="user" />
          {user ? "My account & enquiries" : "Login / Register"}
        </button>
        <button
          onClick={() => mobileGo("/saved")}
          className={uiClasses.buttonReset}
        >
          <Icon name="heart" />
          Saved properties ({savedCount})
        </button>
        <button
          onClick={() => mobileGo("/assistant")}
          className={uiClasses.buttonReset}
        >
          <Icon name="mic" /> AI property search - Hindi / English
        </button>
        <button
          onClick={() => mobileGo("/matches")}
          className={uiClasses.buttonReset}
        >
          <Icon name="check" /> Find my property match
        </button>
        <button
          onClick={() => mobileGo("/account#offers")}
          className={uiClasses.buttonReset}
        >
          <Icon name="tag" /> My negotiation room
        </button>
        <button
          onClick={() => mobileGo("/compare")}
          className={uiClasses.buttonReset}
        >
          <Icon name="area" /> Compare properties
        </button>
        <button
          onClick={() => mobileGo("/insights")}
          className={uiClasses.buttonReset}
        >
          <Icon name="pin" /> Locality prices & reviews
        </button>
        <button
          onClick={() => mobileGo("/account#search-alerts")}
          className={uiClasses.buttonReset}
        >
          <Icon name="search" /> Saved searches & alerts
        </button>
        <button
          onClick={() => {
            onClose();
            onPost();
          }}
          className={uiClasses.buttonReset}
        >
          <Icon name="tag" />
          Post a property for free
        </button>
        <button
          onClick={() => mobileGo("/guides")}
          className={uiClasses.buttonReset}
        >
          <Icon name="shield" />
          Property guides
        </button>
        <button
          onClick={() => mobileGo("/about")}
          className={uiClasses.buttonReset}
        >
          <Icon name="people" />
          About DealBhaiya
        </button>
        {user && (
          <button
            onClick={() => {
              onClose();
              onLogout();
            }}
            className={uiClasses.buttonReset}
          >
            <Icon name="logout" />
            Logout
          </button>
        )}
      </div>
    </Modal>
  );
}

function navigationItem(
  item,
  { user, onAuth, onPost, closeMenu, showIcon = false },
) {
  const accountType = Object.hasOwn(navigationAccountTypes, item.id)
    ? navigationAccountTypes[item.id]
    : undefined;
  const needsLogin = accountType && user?.accountType !== accountType;
  if (needsLogin || item.action === "post") {
    return (
      <button
        key={item.id}
        type="button"
        className={uiClasses.buttonReset}
        onClick={(event) => {
          closeMenu(event);
          if (needsLogin) onAuth(accountType);
          else onPost();
        }}
      >
        {showIcon && <Icon name={needsLogin ? "user" : "tag"} />}
        {item.label}
      </button>
    );
  }

  return (
    <SiteLink key={item.id} href={item.href || "/"} onClick={closeMenu}>
      {showIcon && <Icon name="building" />}
      {item.label}
    </SiteLink>
  );
}

// Tailwind utilities used by this component.
const navbarClasses = {
  brand: `flex items-center gap-[9px] w-max shrink-0 max-[381px]:gap-[7px]`,
  logoLockup: `navbar-logo-lockup max-w-full block`,
  brandLogo: `max-w-full block w-[260px] h-auto object-contain [object-position:left_center] shrink-0`,
  headerHome: `border-solid border-b-[#e0eafa] z-[20] max-[721px]:bottom-auto max-[721px]:border-0
[&_.brand-navbar]:shrink-0 [&_.brand-navbar_.navbar-logo-lockup]:block
[&_.brand-navbar_.navbar-logo-lockup]:w-full [&_.brand-navbar_.navbar-logo-lockup]:object-contain
[&_.brand-navbar_.navbar-logo-lockup]:[object-position:left_center]
max-[721px]:[&_.nav-actions]:ml-auto max-[721px]:[&_.nav-actions_>_.city-pill]:hidden
max-[721px]:[&_.nav-actions_>_.saved-nav]:hidden max-[721px]:[&_.nav-actions_>_.login-button]:hidden
max-[721px]:[&_.nav-actions_>_.logout]:hidden max-[721px]:[&_.nav-actions_>_.mobile-menu]:hidden
max-[360px]:[&_.post-nav]:px-[9px] min-[360px]:max-[721px]:[&_.post-nav]:px-3
max-[360px]:[&_.post-nav]:text-[11px] min-[360px]:max-[721px]:[&_.post-nav]:text-[12px]
max-[721px]:[&_.post-nav]:shadow-none min-[721px]:max-[1281px]:[&_.mobile-menu]:flex
min-[721px]:max-[1281px]:[&_.main-nav]:hidden min-[721px]:max-[1281px]:[&_.main-nav]:absolute
min-[721px]:max-[1281px]:[&_.main-nav]:top-[89px] min-[721px]:max-[1281px]:[&_.main-nav]:left-0
min-[721px]:max-[1281px]:[&_.main-nav]:right-0 min-[721px]:max-[1281px]:[&_.main-nav]:bg-white
min-[721px]:max-[1281px]:[&_.main-nav]:bg-none min-[721px]:max-[1281px]:[&_.main-nav]:text-[#24476d]
min-[721px]:max-[1281px]:[&_.main-nav]:py-5 min-[721px]:max-[1281px]:[&_.main-nav]:px-[25px]
min-[721px]:max-[1281px]:[&_.main-nav]:border-b min-[721px]:max-[1281px]:[&_.main-nav]:border-solid
min-[721px]:max-[1281px]:[&_.main-nav]:border-b-[#e4ebf4]
min-[721px]:max-[1281px]:[&_.main-nav]:shadow-[0_12px_20px_#08274810]
min-[721px]:max-[1281px]:[&_.main-nav.open]:flex min-[721px]:max-[1281px]:[&_.main-nav.open]:flex-col
min-[721px]:max-[1281px]:[&_.main-nav.open]:items-start
min-[721px]:max-[1281px]:[&_.main-nav.open]:gap-3
min-[721px]:max-[1281px]:[&_.main-nav_a]:text-[#24476d]
min-[721px]:max-[1281px]:[&_.main-nav_button]:text-[#24476d]
min-[1281px]:[&:has(.nav-more)_.brand-navbar]:w-[220px] absolute top-0 right-0 bottom-auto left-0
h-[78px] border-0 bg-transparent bg-[linear-gradient(180deg,_#061e32e8,_#09294068,_transparent)]
text-white max-[721px]:relative max-[721px]:top-auto max-[721px]:right-auto max-[721px]:left-auto
max-[721px]:h-16 max-[721px]:bg-white max-[721px]:bg-none max-[721px]:text-[#15365c]
max-[721px]:z-[20] [&_.nav-wrap]:max-w-[1800px] [&_.nav-wrap]:w-[calc(100%_-_70px)]
[&_.nav-wrap]:gap-[22px] max-[721px]:[&_.nav-wrap]:max-w-full
max-[360px]:[&_.nav-wrap]:w-[calc(100%_-_24px)]
min-[360px]:max-[721px]:[&_.nav-wrap]:w-[calc(100%_-_32px)]
min-[721px]:max-[1201px]:[&_.nav-wrap]:w-[calc(100%_-_40px)] max-[721px]:[&_.nav-wrap]:gap-2
min-[721px]:max-[1201px]:[&_.nav-wrap]:gap-4 max-[721px]:[&_.nav-wrap]:m-auto
[&_.brand-navbar]:w-[246px] max-[360px]:[&_.brand-navbar]:w-[125px]
min-[360px]:max-[721px]:[&_.brand-navbar]:w-[clamp(120px,_41vw,_178px)]
min-[721px]:max-[1201px]:[&_.brand-navbar]:w-[220px] max-[721px]:[&_.brand-navbar]:max-w-[none]
max-[721px]:[&_.brand-navbar]:min-w-0 [&_.brand-navbar_.navbar-logo-lockup]:h-[72px]
max-[721px]:[&_.brand-navbar_.navbar-logo-lockup]:h-[56px]
max-[721px]:[&_.brand-navbar_.navbar-logo-lockup]:w-full
max-[721px]:[&_.brand-navbar_.navbar-logo-lockup]:object-contain
max-[721px]:[&_.brand-navbar_.navbar-logo-lockup]:[object-position:left_center] [&_.main-nav]:ml-auto
max-[601px]:[&_.main-nav]:top-[73px] min-[601px]:max-[1281px]:[&_.main-nav]:top-[77px]
max-[1025px]:[&_.main-nav]:text-[#203b60] max-[1025px]:[&_.main-nav]:bg-white
max-[1025px]:[&_.main-nav]:bg-none [&_.main-nav_a]:text-[#e2ebf8]
max-[1025px]:[&_.main-nav_a]:text-[#284d76] [&_.main-nav_button]:text-[#e2ebf8]
max-[1025px]:[&_.main-nav_button]:text-[#284d76] [&_.main-nav_a:hover]:text-white
max-[1025px]:[&_.main-nav_a:hover]:text-[#0073cf] [&_.main-nav_button:hover]:text-white
max-[1025px]:[&_.main-nav_button:hover]:text-[#0073cf] [&_.city-pill]:text-white
[&_.city-pill]:border-[#ffffff60] [&_.city-pill]:bg-[#ffffff0a] [&_.city-pill]:bg-none
max-[601px]:[&_.city-pill]:hidden [&_.post-nav]:bg-white [&_.post-nav]:bg-none
[&_.post-nav]:text-[#073063] [&_.post-nav]:shadow-none max-[721px]:[&_.post-nav]:bg-white
max-[721px]:[&_.post-nav]:bg-none max-[721px]:[&_.post-nav]:text-[#0078da]
max-[721px]:[&_.post-nav]:flex max-[721px]:[&_.post-nav]:border
max-[721px]:[&_.post-nav]:border-solid max-[721px]:[&_.post-nav]:border-[#e0e5eb]
max-[721px]:[&_.post-nav]:rounded-[24px] max-[721px]:[&_.post-nav]:min-h-[36px]
max-[721px]:[&_.post-nav]:py-2 max-[721px]:[&_.post-nav]:px-3 max-[721px]:[&_.post-nav]:text-[12px]
max-[721px]:[&_.post-nav]:gap-[5px] max-[721px]:[&_.post-nav]:whitespace-nowrap
[&_.icon-button:hover]:bg-[#ffffff20] [&_.icon-button:hover]:bg-none
[&_+_.connection-banner]:absolute [&_+_.connection-banner]:top-[78px] [&_+_.connection-banner]:left-0
[&_+_.connection-banner]:right-0 [&_+_.connection-banner]:z-[4]
[&_+_.connection-banner]:bg-[#fff4dbe8] [&_+_.connection-banner]:bg-none
max-[601px]:[&_+_.connection-banner]:top-[74px] max-[721px]:[&_.nav-actions]:gap-0
min-[721px]:max-[1201px]:[&_.nav-actions]:gap-[15px] max-[1025px]:[&_.nav-actions]:ml-auto
max-[721px]:[&_.nav-actions]:shrink-0
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:relative
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:top-auto
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:right-auto
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:bottom-auto
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:left-auto
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:py-[9px]
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:px-3.5
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:text-[10px]
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:bg-[#fff4dd]
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:bg-none
max-[721px]:[&_+_.mobile-quick-nav_+_.connection-banner]:z-[1]`,
  header: `h-[90px] bg-[#f9fcffed] bg-none border-b border-solid border-b-[#e0eafa] relative z-[20]
max-[721px]:h-16 max-[721px]:bg-white max-[721px]:bg-none max-[721px]:top-auto max-[721px]:right-auto
max-[721px]:bottom-auto max-[721px]:left-auto max-[721px]:text-[#15365c] max-[721px]:border-0
[&_.brand-navbar]:w-[300px] [&_.brand-navbar]:shrink-0 max-[360px]:[&_.brand-navbar]:w-[125px]
min-[360px]:max-[721px]:[&_.brand-navbar]:w-[clamp(120px,_41vw,_178px)]
min-[721px]:max-[1201px]:[&_.brand-navbar]:w-[260px] max-[721px]:[&_.brand-navbar]:max-w-[none]
max-[721px]:[&_.brand-navbar]:min-w-0 [&_.brand-navbar_.navbar-logo-lockup]:block
[&_.brand-navbar_.navbar-logo-lockup]:w-full [&_.brand-navbar_.navbar-logo-lockup]:h-[82px]
[&_.brand-navbar_.navbar-logo-lockup]:object-contain
[&_.brand-navbar_.navbar-logo-lockup]:[object-position:left_center]
max-[721px]:[&_.brand-navbar_.navbar-logo-lockup]:h-[56px]
max-[360px]:[&_.nav-wrap]:w-[calc(100%_-_24px)]
min-[360px]:max-[721px]:[&_.nav-wrap]:w-[calc(100%_-_32px)] max-[721px]:[&_.nav-wrap]:max-w-full
max-[721px]:[&_.nav-wrap]:gap-2 max-[721px]:[&_.nav-wrap]:m-auto max-[721px]:[&_.nav-actions]:ml-auto
max-[721px]:[&_.nav-actions]:gap-0 max-[721px]:[&_.nav-actions]:shrink-0
max-[721px]:[&_.nav-actions_>_.city-pill]:hidden max-[721px]:[&_.nav-actions_>_.saved-nav]:hidden
max-[721px]:[&_.nav-actions_>_.login-button]:hidden max-[721px]:[&_.nav-actions_>_.logout]:hidden
max-[721px]:[&_.nav-actions_>_.mobile-menu]:hidden max-[721px]:[&_.post-nav]:flex
max-[721px]:[&_.post-nav]:bg-white max-[721px]:[&_.post-nav]:bg-none
max-[721px]:[&_.post-nav]:text-[#0078da] max-[721px]:[&_.post-nav]:border
max-[721px]:[&_.post-nav]:border-solid max-[721px]:[&_.post-nav]:border-[#e0e5eb]
max-[721px]:[&_.post-nav]:rounded-[24px] max-[721px]:[&_.post-nav]:min-h-[36px]
max-[721px]:[&_.post-nav]:py-2 max-[360px]:[&_.post-nav]:px-[9px]
min-[360px]:max-[721px]:[&_.post-nav]:px-3 max-[360px]:[&_.post-nav]:text-[11px]
min-[360px]:max-[721px]:[&_.post-nav]:text-[12px] max-[721px]:[&_.post-nav]:gap-[5px]
max-[721px]:[&_.post-nav]:shadow-none max-[721px]:[&_.post-nav]:whitespace-nowrap
min-[721px]:max-[1281px]:[&_.mobile-menu]:flex min-[721px]:max-[1281px]:[&_.main-nav]:hidden
min-[721px]:max-[1281px]:[&_.main-nav]:absolute min-[721px]:max-[1281px]:[&_.main-nav]:top-[89px]
min-[721px]:max-[1281px]:[&_.main-nav]:left-0 min-[721px]:max-[1281px]:[&_.main-nav]:right-0
min-[721px]:max-[1281px]:[&_.main-nav]:bg-white min-[721px]:max-[1281px]:[&_.main-nav]:bg-none
min-[721px]:max-[1281px]:[&_.main-nav]:text-[#24476d] min-[721px]:max-[1281px]:[&_.main-nav]:py-5
min-[721px]:max-[1281px]:[&_.main-nav]:px-[25px] min-[721px]:max-[1281px]:[&_.main-nav]:border-b
min-[721px]:max-[1281px]:[&_.main-nav]:border-solid
min-[721px]:max-[1281px]:[&_.main-nav]:border-b-[#e4ebf4]
min-[721px]:max-[1281px]:[&_.main-nav]:shadow-[0_12px_20px_#08274810]
min-[721px]:max-[1281px]:[&_.main-nav.open]:flex min-[721px]:max-[1281px]:[&_.main-nav.open]:flex-col
min-[721px]:max-[1281px]:[&_.main-nav.open]:items-start
min-[721px]:max-[1281px]:[&_.main-nav.open]:gap-3
min-[721px]:max-[1281px]:[&_.main-nav_a]:text-[#24476d]
min-[721px]:max-[1281px]:[&_.main-nav_button]:text-[#24476d]
min-[1281px]:[&:has(.nav-more)_.brand-navbar]:w-[220px]`,
  wrap: `max-w-[1460px] w-[calc(100%_-_80px)] m-auto h-full flex items-center justify-between gap-[25px]
max-[381px]:w-[calc(100%_-_24px)] min-[381px]:max-[721px]:w-[calc(100%_-_32px)]
min-[721px]:max-[1201px]:w-[calc(100%_-_48px)] max-[721px]:gap-3 min-[721px]:max-[1101px]:gap-4
min-[1101px]:max-[1201px]:gap-5`,
  links: `flex items-center gap-[27px] max-[1025px]:hidden max-[961px]:gap-[15px]
min-[961px]:max-[1201px]:gap-4.5 min-[1281px]:gap-5 max-[1025px]:absolute max-[721px]:top-[73px]
min-[721px]:max-[1025px]:top-[89px] max-[1025px]:left-0 max-[1025px]:right-0 max-[1025px]:bg-white
max-[1025px]:bg-none max-[1025px]:py-5 max-[1025px]:px-[25px] max-[1025px]:border-b
max-[1025px]:border-solid max-[1025px]:border-b-line max-[1025px]:shadow-[0_12px_20px_#08274810]
[&_a]:flex [&_a]:items-center [&_a]:gap-[5px] [&_a]:text-[14px] [&_a]:font-[650]
[&_a]:whitespace-nowrap [&_a]:py-2 [&_a]:px-0 [&_button]:flex [&_button]:items-center
[&_button]:gap-[5px] [&_button]:text-[14px] [&_button]:font-[650] [&_button]:whitespace-nowrap
[&_button]:py-2 [&_button]:px-0 [&_a:hover]:text-brand [&_button:hover]:text-brand
max-[1025px]:[&.open]:flex max-[1025px]:[&.open]:flex-col max-[1025px]:[&.open]:items-start
max-[1025px]:[&.open]:gap-3 [&_.nav-more_>_div_>_a]:text-[#315471]! [&_.nav-more_>_div_>_a]:block
[&_.nav-more_>_div_>_a]:text-left [&_.nav-more_>_div_>_a]:py-2.5 [&_.nav-more_>_div_>_a]:px-3
[&_.nav-more_>_div_>_a]:w-full [&_.nav-more_>_div_>_a]:whitespace-normal
[&_.nav-more_>_div_>_button]:text-[#315471]! [&_.nav-more_>_div_>_button]:block
[&_.nav-more_>_div_>_button]:text-left [&_.nav-more_>_div_>_button]:py-2.5
[&_.nav-more_>_div_>_button]:px-3 [&_.nav-more_>_div_>_button]:w-full
[&_.nav-more_>_div_>_button]:whitespace-normal [&_.nav-more_>_div_>_a:hover]:bg-[#f0f7ff]
[&_.nav-more_>_div_>_a:hover]:bg-none [&_.nav-more_>_div_>_a:hover]:rounded-[6px]
[&_.nav-more_>_div_>_button:hover]:bg-[#f0f7ff] [&_.nav-more_>_div_>_button:hover]:bg-none
[&_.nav-more_>_div_>_button:hover]:rounded-[6px]`,
  more: `relative text-[14px] font-semibold whitespace-nowrap [&_>_summary]:flex [&_>_summary]:items-center
[&_>_summary]:gap-[5px] [&_>_summary]:cursor-pointer [&_>_summary]:list-none [&_>_summary]:py-2
[&_>_summary]:px-0 [&_>_summary::-webkit-details-marker]:hidden [&_>_div]:absolute [&_>_div]:right-0
[&_>_div]:top-full [&_>_div]:min-w-[220px] [&_>_div]:max-w-[300px] [&_>_div]:max-h-[60dvh]
[&_>_div]:overflow-auto [&_>_div]:bg-white [&_>_div]:bg-none [&_>_div]:border [&_>_div]:border-solid
[&_>_div]:border-[#dfeaf5] [&_>_div]:rounded-[9px] [&_>_div]:shadow-[0_10px_30px_#173a5e20]
[&_>_div]:p-2.5 [&_>_div]:z-[25]`,
  actions: `flex items-center gap-5 max-[381px]:gap-[9px] min-[381px]:max-[721px]:gap-3
min-[721px]:max-[961px]:gap-4 min-[961px]:max-[1201px]:gap-3.5 max-[1201px]:[&_.post-nav]:text-[11px]
max-[1201px]:[&_.post-nav]:py-2.5 max-[1201px]:[&_.post-nav]:px-3
max-[961px]:[&_.saved-nav_span]:hidden`,
  saved: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer text-inherit
border-0 bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] flex items-center
gap-[7px] text-[13px] font-semibold whitespace-nowrap py-1.5 px-0 max-[721px]:[&_svg]:w-[21px]`,
  account: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer text-inherit
border-0 bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] flex items-center
gap-[7px] text-[13px] font-semibold whitespace-nowrap py-1.5 px-0 max-[961px]:[&_span]:hidden
min-[1281px]:[&_>_span]:max-w-[85px] min-[1281px]:[&_>_span]:overflow-hidden
min-[1281px]:[&_>_span]:text-ellipsis`,
  post: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] inline-flex items-center justify-center gap-2.5 bg-transparent
bg-[linear-gradient(150deg,_#087df4,_#0056cf_70%,_#00469d)] border border-solid border-transparent
rounded-[9px] text-white font-bold shadow-[0_5px_13px_#075dcb18]
[transition:transform_0.2s,_box-shadow_0.2s] hover:[transform:translateY(-2px)]
hover:shadow-[0_6px_18px_#075dcb35] py-[11px] px-4.5 min-h-[42px] text-[13px] max-[721px]:hidden
max-[721px]:[&_.free-label]:bg-[#16a565] max-[721px]:[&_.free-label]:bg-none
max-[721px]:[&_.free-label]:text-white max-[360px]:[&_.free-label]:text-[8px]
min-[360px]:max-[721px]:[&_.free-label]:text-[9px] max-[721px]:[&_.free-label]:rounded-[9px]
max-[721px]:[&_.free-label]:py-0.5 max-[360px]:[&_.free-label]:px-[5px]
min-[360px]:max-[721px]:[&_.free-label]:px-1.5`,
  menuToggle: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer text-inherit
border-0 bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] items-center
justify-center p-2 rounded-[8px] hover:bg-[#edf4ff] hover:bg-none hidden max-[1025px]:flex
max-[721px]:p-[3px]`,
  mobileQuickNav: `hidden max-[721px]:flex max-[721px]:gap-1 max-[721px]:bg-white max-[721px]:bg-none
max-[721px]:h-[72px] max-[721px]:overflow-x-auto max-[721px]:overflow-y-hidden max-[721px]:pt-[3px]
max-[360px]:px-3 min-[360px]:max-[721px]:px-4 max-[721px]:pb-[9px] max-[721px]:[scrollbar-width:none]
max-[721px]:[overscroll-behavior-x:contain] max-[721px]:[scroll-snap-type:x_proximity]
max-[721px]:relative max-[721px]:z-[10] max-[721px]:[&::-webkit-scrollbar]:hidden
max-[721px]:[&_>_a]:[flex:0_0_72px] max-[721px]:[&_>_a]:flex max-[721px]:[&_>_a]:flex-col
max-[721px]:[&_>_a]:items-center max-[721px]:[&_>_a]:justify-center max-[721px]:[&_>_a]:gap-[7px]
max-[721px]:[&_>_a]:text-[12px] max-[721px]:[&_>_a]:text-[#16283b] max-[721px]:[&_>_a]:font-semibold
max-[721px]:[&_>_a]:[scroll-snap-align:start] max-[721px]:[&_>_a]:min-h-[57px]
max-[721px]:[&_>_a]:whitespace-nowrap max-[360px]:[&_>_a]:basis-[68px]
max-[721px]:[&_>_a_>_span]:text-[#0087df] max-[721px]:[&_>_a_>_span]:flex
max-[721px]:[&_>_a_>_span]:items-center max-[721px]:[&_>_a_>_span]:justify-center
max-[721px]:[&_>_a_>_span]:h-[30px] max-[721px]:[&_>_a_>_span]:w-[35px]
max-[721px]:[&_>_a_>_span]:rounded-[7px] max-[721px]:[&_>_a_>_span]:bg-transparent
max-[721px]:[&_>_a_>_span]:bg-[linear-gradient(135deg,_#fff_55%,_#e6f3ff_55%)]`,
  mobileBottomNav: `hidden max-[721px]:grid max-[721px]:fixed max-[721px]:left-0 max-[721px]:right-0 max-[721px]:bottom-0
max-[721px]:[grid-template-columns:repeat(6,_minmax(0,_1fr))] max-[721px]:bg-white
max-[721px]:bg-none max-[721px]:border-t max-[721px]:border-solid max-[721px]:border-t-[#e5e8ed]
max-[721px]:shadow-[0_-2px_9px_#17355009] max-[721px]:z-[60] max-[721px]:pt-2
max-[721px]:pr-[max(4px,_env(safe-area-inset-right,_0px))]
max-[721px]:pb-[calc(8px_+_env(safe-area-inset-bottom,_0px))]
max-[721px]:pl-[max(4px,_env(safe-area-inset-left,_0px))]
max-[721px]:[@media(max-height:_500px)]:pt-[5px]
max-[721px]:[@media(max-height:_500px)]:pb-[calc(5px_+_env(safe-area-inset-bottom,_0px))]
max-[721px]:[&_>_a]:flex max-[721px]:[&_>_a]:flex-col max-[721px]:[&_>_a]:items-center
max-[721px]:[&_>_a]:justify-start max-[721px]:[&_>_a]:gap-1.5 max-[721px]:[&_>_a]:min-h-[46px]
max-[721px]:[&_>_a]:pt-[3px] max-[721px]:[&_>_a]:px-0 max-[721px]:[&_>_a]:pb-0
max-[360px]:[&_>_a]:text-[9px] min-[360px]:max-[721px]:[&_>_a]:text-[10px]
max-[721px]:[&_>_a]:font-[450] max-[721px]:[&_>_a]:text-[#7c8793] max-[721px]:[&_>_a]:min-w-0
max-[721px]:[&_>_a]:leading-[1.4] max-[721px]:[@media(max-height:_500px)]:[&_>_a]:gap-[3px]
max-[721px]:[@media(max-height:_500px)]:[&_>_a]:min-h-10 max-[721px]:[&_>_button]:flex
max-[721px]:[&_>_button]:flex-col max-[721px]:[&_>_button]:items-center
max-[721px]:[&_>_button]:justify-start max-[721px]:[&_>_button]:gap-1.5
max-[721px]:[&_>_button]:min-h-[46px] max-[721px]:[&_>_button]:pt-[3px] max-[721px]:[&_>_button]:px-0
max-[721px]:[&_>_button]:pb-0 max-[360px]:[&_>_button]:text-[9px]
min-[360px]:max-[721px]:[&_>_button]:text-[10px] max-[721px]:[&_>_button]:font-[450]
max-[721px]:[&_>_button]:text-[#7c8793] max-[721px]:[&_>_button]:min-w-0
max-[721px]:[&_>_button]:leading-[1.4] max-[721px]:[@media(max-height:_500px)]:[&_>_button]:gap-[3px]
max-[721px]:[@media(max-height:_500px)]:[&_>_button]:min-h-10 max-[721px]:[&_>_a_>_svg]:w-[22px]
max-[721px]:[&_>_a_>_svg]:h-[22px] max-[721px]:[&_>_a_>_svg]:[stroke-width:1.8]
max-[721px]:[&_>_button_>_svg]:w-[22px] max-[721px]:[&_>_button_>_svg]:h-[22px]
max-[721px]:[&_>_button_>_svg]:[stroke-width:1.8] max-[721px]:[&_>_a_>_span]:text-[#355573]
max-[721px]:[&_>_a_>_span]:max-w-full max-[721px]:[&_>_a_>_span]:whitespace-nowrap
max-[721px]:[&_>_a_>_span]:overflow-hidden max-[721px]:[&_>_a_>_span]:text-ellipsis
max-[721px]:[&_>_button_>_span:last-child]:text-[#355573]
max-[721px]:[&_>_button_>_span:last-child]:max-w-full
max-[721px]:[&_>_button_>_span:last-child]:whitespace-nowrap
max-[721px]:[&_>_button_>_span:last-child]:overflow-hidden
max-[721px]:[&_>_button_>_span:last-child]:text-ellipsis
max-[721px]:[&_a[aria-current='page']]:text-[#0079dc]
max-[721px]:[&_a[aria-current='page']]:font-[750]
max-[721px]:[&_a[aria-current='page']_>_span]:text-[#0079dc]
max-[721px]:[&_a[aria-current='page']_svg]:fill-[#e4f3ff]`,
  mobileSellIcon: `max-[721px]:relative max-[721px]:flex max-[721px]:h-[22px] max-[721px]:text-[#87929e]
max-[721px]:[&_svg]:w-[22px] max-[721px]:[&_svg]:h-[22px] max-[721px]:[&_small]:absolute
max-[721px]:[&_small]:bottom-[-5px] max-[721px]:[&_small]:left-[50%]
max-[721px]:[&_small]:[transform:translateX(-50%)] max-[721px]:[&_small]:text-[7px]
max-[721px]:[&_small]:bg-[#16a565] max-[721px]:[&_small]:bg-none max-[721px]:[&_small]:text-white
max-[721px]:[&_small]:font-[750] max-[721px]:[&_small]:leading-[1] max-[721px]:[&_small]:py-0.5
max-[721px]:[&_small]:px-1 max-[721px]:[&_small]:rounded-[4px] max-[721px]:[&_small]:border
max-[721px]:[&_small]:border-solid max-[721px]:[&_small]:border-white`,
  mobileMenuLinks: `flex flex-col gap-1.5 [&_>_p]:text-[14px] [&_>_p]:text-[#71839c] [&_>_p]:mt-[5px] [&_>_p]:mx-0
[&_>_p]:mb-[15px] [&_>_button]:flex [&_>_button]:gap-3.5 [&_>_button]:items-center
[&_>_button]:text-left [&_>_button]:py-[15px] [&_>_button]:px-2.5 [&_>_button]:text-[14px]
[&_>_button]:rounded-[8px] [&_>_button]:min-h-12 [&_>_button:hover]:bg-[#f0f7ff]
[&_>_button:hover]:bg-none [&_>_button:hover]:text-[#0078d9] [&_svg]:text-[#1488db]`,
  mobileMenuSiteLinks: `flex flex-col gap-1.5 border-b border-solid border-b-[#e5edf5] pb-3 mb-2.5 [&_>_a]:flex
[&_>_a]:items-center [&_>_a]:gap-3.5 [&_>_a]:py-[13px] [&_>_a]:px-2.5 [&_>_a]:text-[14px]
[&_>_a]:text-left [&_>_a]:text-[#3b6184] [&_>_button]:flex [&_>_button]:items-center
[&_>_button]:gap-3.5 [&_>_button]:py-[13px] [&_>_button]:px-2.5 [&_>_button]:text-[14px]
[&_>_button]:text-left [&_>_button]:text-[#3b6184] [&_svg]:text-[#1488db] [&_>_a:hover]:bg-[#f1f8ff]
[&_>_a:hover]:bg-none [&_>_a:hover]:rounded-[7px] [&_>_button:hover]:bg-[#f1f8ff]
[&_>_button:hover]:bg-none [&_>_button:hover]:rounded-[7px]`,
};
