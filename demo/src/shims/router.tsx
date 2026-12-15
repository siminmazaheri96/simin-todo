import { forwardRef, type AnchorHTMLAttributes } from "react";
import { toast } from "sonner";
import { resetDemo } from "../lib/demo-store";

// Sign-in and settings pages aren't part of the static demo.
type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; replace?: boolean };

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, onClick, replace: _replace, ...props },
  ref,
) {
  return (
    <a
      ref={ref}
      href="#"
      {...props}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
        toast("This is a demo", {
          description:
            to === "/settings"
              ? "Settings aren't included. Your tasks are saved in this browser only."
              : "Accounts aren't included. Your tasks are saved in this browser only.",
          action: { label: "Reset demo data", onClick: resetDemo },
        });
      }}
    />
  );
});

export function useNavigate() {
  return async (_opts: unknown) => {};
}

export function useRouter() {
  return { invalidate: async () => {} };
}
