"use client";
import { useEffect, useState } from "react";

// Default countries fallback (used until API loads / if API fails)
const FALLBACK = [
  { code: "91",  name: "India",         flag: "🇮🇳" },
  { code: "1",   name: "US / Canada",   flag: "🇺🇸" },
  { code: "44",  name: "UK",            flag: "🇬🇧" },
  { code: "971", name: "UAE",           flag: "🇦🇪" },
  { code: "966", name: "Saudi Arabia",  flag: "🇸🇦" },
  { code: "974", name: "Qatar",         flag: "🇶🇦" },
  { code: "92",  name: "Pakistan",      flag: "🇵🇰" },
  { code: "880", name: "Bangladesh",    flag: "🇧🇩" },
  { code: "94",  name: "Sri Lanka",     flag: "🇱🇰" },
  { code: "60",  name: "Malaysia",      flag: "🇲🇾" },
  { code: "65",  name: "Singapore",     flag: "🇸🇬" },
  { code: "61",  name: "Australia",     flag: "🇦🇺" },
  { code: "49",  name: "Germany",       flag: "🇩🇪" },
  { code: "33",  name: "France",        flag: "🇫🇷" },
  { code: "39",  name: "Italy",         flag: "🇮🇹" },
  { code: "34",  name: "Spain",         flag: "🇪🇸" },
  { code: "55",  name: "Brazil",        flag: "🇧🇷" },
  { code: "81",  name: "Japan",         flag: "🇯🇵" },
  { code: "82",  name: "South Korea",   flag: "🇰🇷" },
  { code: "86",  name: "China",         flag: "🇨🇳" },
  { code: "7",   name: "Russia",        flag: "🇷🇺" },
];

export function useContactContent() {
  const [content, setContent] = useState({
    label: "Get In Touch",
    heading: "",
    email: "",
    phone: "",
    whatsapp: "",
    countries: FALLBACK,
  });

  useEffect(() => {
    fetch("/api/contact-content")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setContent({
            label: d.label || "Get In Touch",
            heading: d.heading || "",
            email: d.email || "",
            phone: d.phone || "",
            whatsapp: d.whatsapp || "",
            countries:
              Array.isArray(d.countries) && d.countries.length > 0
                ? d.countries.map((c) => ({ code: c.code, name: c.name, flag: c.flag || "🌐" }))
                : FALLBACK,
          });
        }
      })
      .catch(() => {});
  }, []);

  return content;
}

export default useContactContent;
