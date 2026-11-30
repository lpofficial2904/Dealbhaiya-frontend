import { cn } from "../lib";

export default function Icon({ name, size = 22, ...props }) {
  const paths = {
    download: <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />,
    expand: <path d="M14 3h7v7m0-7-7 7M10 21H3v-7m0 7 7-7" />,
    mic: (
      <>
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" />
      </>
    ),
    pool: (
      <>
        <path d="M2 17q2-2 4 0t4 0t4 0t4 0t4 0M2 21q2-2 4 0t4 0t4 0t4 0M6 14V5a2 2 0 0 1 4 0m5 9V5a2 2 0 0 1 4 0M6 8h9m-9 4h9" />
      </>
    ),
    gym: <path d="M2 9v6m3-9v12m3-9v6m0-3h8m0-3v6m3-9v12m3-9v6" />,
    tree: (
      <>
        <path d="m12 2-6 7h3l-5 7h6v6h4v-6h6l-5-7h3Z" />
      </>
    ),
    play: (
      <>
        <path d="M3 21V5h7v7l9 9h3M3 9h7m-7 4h7m-7 4h7m0-5v9M2 21h10" />
      </>
    ),
    hospital: (
      <>
        <path d="M5 22V6h14v16M2 22h20M10 2h4v8h-4Zm-2 3h8M8 14h2m4 0h2m-8 4h2m4 0h2" />
      </>
    ),
    school: (
      <>
        <path d="m2 8 10-5 10 5-10 5Zm4 3v6l6 3 6-3v-6M22 8v9" />
      </>
    ),
    train: (
      <>
        <rect x="5" y="2" width="14" height="17" rx="4" />
        <path d="M5 11h14m-7-9v9M8 23l2-4m6 4-2-4M8 15h1m6 0h1" />
      </>
    ),
    plane: (
      <path d="m2 16 8-5V4a2 2 0 0 1 4 0v7l8 5v3l-8-3v4l2 2H8l2-2v-4l-8 3Z" />
    ),
    shop: (
      <>
        <path d="M3 10V5h18v5M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M4 13v9h16v-9M9 22v-7h6v7" />
      </>
    ),
    road: (
      <>
        <path d="M7 2 2 22m15-20 5 20M12 2v4m0 4v4m0 4v4" />
      </>
    ),
    home: (
      <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" />
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    ),
    user: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M3 22v-3a9 9 0 0 1 18 0v3Z" />
      </>
    ),
    building: (
      <path d="M3 21V6h8v15M11 3h9v18M1 21h22M6 9h2m-2 4h2m-2 4h2m6-11h3m-3 4h3m-3 4h3m-3 4h3" />
    ),
    key: (
      <>
        <circle cx="8" cy="8" r="5" />
        <path d="m12 12 9 9m-5-5 3-3m0 6 3-3" />
      </>
    ),
    tag: (
      <>
        <path d="M3 3h8l10 10-8 8L3 11Z" />
        <circle cx="7.5" cy="7.5" r=".7" />
      </>
    ),
    chevron: <path d="m6 9 6 6 6-6" />,
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 10h18" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    shield: (
      <>
        <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z" />
        <path d="m8 11 3 3 5-5" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="7" r="4" />
        <path d="M2 21v-3a7 7 0 0 1 14 0v3Zm15-17a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 6" />
      </>
    ),
    support: (
      <path d="M3 14v-3a9 9 0 0 1 18 0v3M6 12H3v8h3Zm15 0h-3v8h3Zm-2 8-5 2h-3" />
    ),
    bed: (
      <path d="M3 18V5m18 13v-7H3m3 0V7h6v4m0-4h6v4M3 18h18M3 22v-4m18 4v-4" />
    ),
    area: <path d="M9 3H3v6m12 12h6v-6M3 3l7 7m11 11-7-7M15 3h6v6M3 15v6h6" />,
    photos: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="m3 16 5-5 4 4 3-3 6 6" />
        <circle cx="16" cy="9" r="1" />
      </>
    ),
    link: (
      <path d="M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2m3 5a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2" />
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    star: <path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" />,
    phone: (
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2A20 20 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3l2 5-2.5 2.5a16 16 0 0 0 8 8L17 15Z" />
    ),
    mail: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m2 5 10 8L22 5" />
      </>
    ),
    facebook: (
      <path d="M14 21v-8h3l.5-4H14V7c0-1 .4-1.5 1.5-1.5H18V2h-3c-3 0-5 1.8-5 5v2H7v4h3v8" />
    ),
    whatsapp: (
      <>
        <path d="M4 17a9 9 0 1 1 3 3l-4 1Z" />
        <path d="M9 8c-1 0-1.5 1-1.2 2.2a8 8 0 0 0 5.7 5.8c1.1.3 2.2-.3 2.4-1.2l-2.3-1.3-1 1a5.5 5.5 0 0 1-2.9-2.8l.9-1Z" />
      </>
    ),
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </>
    ),
    youtube: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path d="m10 9 5 3-5 3Z" />
      </>
    ),
    loan: (
      <>
        <path d="M3 20h5l3 2 10-7c1-2-1-3-3-2l-5 3M3 14h6l4 2c2 1 1 3-1 3H8M3 12v10" />
        <circle cx="15" cy="6" r="5" />
        <path d="M13 4h4m-4 2h4m-4-2c4 0 4 3 0 3l3 2" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
        <circle cx="8" cy="6" r="2" />
        <circle cx="16" cy="12" r="2" />
        <circle cx="10" cy="18" r="2" />
      </>
    ),
    logout: <path d="M10 3H3v18h7m5-14 5 5-5 5m-7-5h12" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
      className={cn("shrink-0", props.className)}
    >
      {paths[name] || paths.home}
    </svg>
  );
}
