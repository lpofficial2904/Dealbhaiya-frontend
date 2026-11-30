import { getWebsiteData } from "../server/api";
import WebsiteLayout from "../components/WebsiteLayout";
import "../index.css";

const layoutClasses = {
  html: `scroll-smooth scroll-pt-[100px] motion-reduce:[&_*]:scroll-auto!
motion-reduce:[&_*]:[transition:none]! motion-reduce:[&_*]:animate-none!
motion-reduce:[&_*:before]:scroll-auto! motion-reduce:[&_*:before]:[transition:none]!
motion-reduce:[&_*:before]:animate-none! motion-reduce:[&_*:after]:scroll-auto!
motion-reduce:[&_*:after]:[transition:none]! motion-reduce:[&_*:after]:animate-none!`,
};

export const dynamic = "force-dynamic";
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0065e8",
};

export default async function RootLayout({ children }) {
  let initialData = null;
  try {
    initialData = await getWebsiteData();
  } catch {
    /* Client retry screen handles API downtime. */
  }

  return (
    <html lang="en" className={layoutClasses.html}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;450;500;550;600;650;700&family=Manrope:wght@400;500;600;650;700;750;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body text-[#10213d] bg-white bg-none [font-synthesis:none] font-normal m-0 max-[721px]:pb-[calc(70px_+_env(safe-area-inset-bottom,_0px))]">
        <WebsiteLayout initialData={initialData}>{children}</WebsiteLayout>
      </body>
    </html>
  );
}
