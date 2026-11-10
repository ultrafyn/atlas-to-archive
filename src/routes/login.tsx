import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Log in — LandLocator" },
      { name: "description", content: "Sign in to map, verify and manage land parcels." },
      { property: "og:title", content: "Log in — LandLocator" },
      { property: "og:description", content: "Sign in to map, verify and manage land parcels." },
    ],
  }),
  component: clientPage(() => import("@/pages/auth/Login")),
});
