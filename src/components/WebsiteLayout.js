"use client";

import WebsiteProvider from "../context/WebsiteProvider";
import useWebsite from "../hooks/useWebsite";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WebsiteDialogs from "./WebsiteDialogs";
import ConnectionBanner from "./ConnectionBanner";
import ToastNotification from "./ToastNotification";
import WebsiteStatus from "./WebsiteStatus";
import { CompareTray } from "./PropertyComparison";
import WebsiteIntro from "./WebsiteIntro";

export default function WebsiteLayout({ initialData, children }) {
  return (
    <WebsiteProvider initialData={initialData}>
      <WebsiteIntro>
        <WebsiteShell>{children}</WebsiteShell>
      </WebsiteIntro>
    </WebsiteProvider>
  );
}

function WebsiteShell({ children }) {
  const {
    path,
    saved,
    user,
    openAuth,
    postProperty,
    logout,
    site,
    connection,
  } = useWebsite();

  if (!site || connection === "loading" || connection === "offline")
    return <WebsiteStatus />;

  return (
    <>
      <a
        className={`skip-link ${websiteLayoutClasses.skipLink}`}
        href="#main-content"
      >
        Skip to content
      </a>
      <Navbar
        home={path === "/"}
        savedCount={saved.length}
        user={user}
        onAuth={openAuth}
        onPost={postProperty}
        onLogout={logout}
      />
      <ConnectionBanner />
      <main id="main-content">{children}</main>
      <Footer onPost={postProperty} />
      <CompareTray />
      <WebsiteDialogs />
      <ToastNotification />
    </>
  );
}

// Tailwind utilities used by this component.
const websiteLayoutClasses = {
  skipLink: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] absolute top-[-60px]
left-5 bg-white bg-none p-[15px] z-[200] focus:top-2.5`,
};
