import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/agency")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Agency portal — LandLocator" },
      { name: "description", content: "Manage your agency's land records and team." },
      { property: "og:title", content: "Agency portal — LandLocator" },
      { property: "og:description", content: "Manage your agency's land records and team." },
    ],
  }),
  component: clientPage(() => import("@/pages/agency/AgencyPortal"), { requireAuth: true }),
});
