"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getPublicAssetUrl, settingsApi } from "./api";

const DEFAULT_SETTINGS = {
  title: "Smart Pos",
  copyright: "© 2026 Smart Pos. All rights reserved.",
  dynamicText: "Development By",
  dynamicLinkText: "Smart IT",
  dynamicLink: "https://smartitcorner.com/",
  appLink: "",
  adminLogo: "",
  frontendLogo: "",
  invoiceLogo: "",
  favicon: "",
};

const PlatformSettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  setSettings: () => {},
});

export function PlatformSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    settingsApi
      .getGlobal()
      .then(({ data }) => {
        if (active) setSettings({ ...DEFAULT_SETTINGS, ...data });
      })
      .catch((error) => {
        console.error("Could not load global platform settings:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = settings.title || DEFAULT_SETTINGS.title;

    let favicon = document.querySelector('link[data-platform-settings="favicon"]');
    if (settings.favicon) {
      if (!favicon) {
        favicon = document.createElement("link");
        favicon.rel = "icon";
        favicon.dataset.platformSettings = "favicon";
        document.head.appendChild(favicon);
      }
      favicon.href = getPublicAssetUrl(settings.favicon);
    } else {
      favicon?.remove();
    }
  }, [settings]);

  return (
    <PlatformSettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </PlatformSettingsContext.Provider>
  );
}

export function usePlatformSettings() {
  return useContext(PlatformSettingsContext);
}
