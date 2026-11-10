import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Dashboard — LandLocator" },
      { name: "description", content: "Your land mapping overview." },
      { property: "og:title", content: "Dashboard — LandLocator" },
      { property: "og:description", content: "Your land mapping overview." },
    ],
  }),
  component: clientPage(() => import("@/pages/dashboard/Dashboard"), { requireAuth: true }),
});
