// Small adapter so the ported LandLocator screens keep their string-path navigation
// on top of TanStack Router.
import { useRouter, useRouterState } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, MouseEvent } from "react";

export function useNavigate() {
  const router = useRouter();
  return (to: string | number, opts?: { replace?: boolean }) => {
    if (typeof to === "number") return router.history.go(to);
    if (opts?.replace) router.history.replace(to);
    else router.history.push(to);
  };
}

export function useParams<T extends Record<string, string | undefined>>(): T {
  const params: Record<string, string> = useRouterState({ select: (s) => (s.matches[s.matches.length - 1]?.params ?? {}) as Record<string, string> });
  return params as T;
}

export function Link({ to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const router = useRouter();
  return (
    <a
      href={to}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        router.history.push(to);
      }}
      {...rest}
    />
  );
}
