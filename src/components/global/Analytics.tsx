"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function Analytics() {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    if (
      location.origin !== "https://lucaschabiron.com" ||
      !pathname ||
      /^\/admin(?:\/|$)/i.test(pathname) ||
      navigator.doNotTrack === "1" ||
      ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
    ) {
      previous.current = null;
      return;
    }
    if (previous.current === pathname) return;

    const referrer = previous.current
      ? location.origin + previous.current
      : document.referrer && new URL(document.referrer).origin;
    previous.current = pathname;

    void fetch("https://stats.lucaschabiron.com/api/send", {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "event",
        payload: {
          website: "4096299a-54bf-480c-ad7f-1d8eede9e58e",
          hostname: location.hostname,
          url: pathname,
          referrer,
          title: document.title,
          language: navigator.language,
          screen: `${screen.width}x${screen.height}`,
        },
      }),
    }).catch(() => {
      // Analytics failures must not interrupt navigation.
    });
  }, [pathname]);

  return null;
}
