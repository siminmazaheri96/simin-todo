import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// Same API as Lovable_todo/account-provider.tsx, without Supabase: no signed-in user.
type Theme = "light" | "dark";
type DemoUser = { user_metadata: Record<string, unknown> };
const AccountContext = createContext<{ user: DemoUser | null; theme: Theme; setTheme: (t: Theme) => void }>({
  user: null,
  theme: "light",
  setTheme: () => {},
});

export function AccountProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem("todo-theme") === "dark" ? "dark" : "light",
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("todo-theme", theme);
  }, [theme]);
  return <AccountContext.Provider value={{ user: null, theme, setTheme }}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  return useContext(AccountContext);
}
