"use client";

// createTheme is safe to import and use during server rendering
import { createTheme } from "@ds/theme";
import AppContext from "./AppContext";
import ThemeSwitch from "./ThemeSwitch";
import usePreferences from "./usePreferences";

export default function Layout({ children }: React.PropsWithChildren) {
  const theme = createTheme({ mode: usePreferences("theme") });

  return (
    <AppContext.Provider value={theme}>
      <div class="page">{children}</div>
      <ThemeSwitch />
    </AppContext.Provider>
  );
}
