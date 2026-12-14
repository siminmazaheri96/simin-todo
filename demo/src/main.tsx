import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster, toast } from "sonner";
import { Dashboard } from "../../Lovable_todo/dashboard";
import { AccountProvider } from "./shims/account-provider";
import { loadDemoWorkspace, resetDemo } from "./lib/demo-store";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AccountProvider>
      <Dashboard savedWorkspace={loadDemoWorkspace()} />
      <Toaster position="bottom-center" />
    </AccountProvider>
  </StrictMode>,
);

toast("Welcome to the simin' todo demo", {
  description: "Try adding, editing and completing tasks. Changes are saved in this browser only.",
  duration: 8000,
  action: { label: "Reset demo data", onClick: resetDemo },
});
