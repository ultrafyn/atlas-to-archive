import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/agency")({
  head: () => ({
    meta: [
      { title: "Agency portal — LandLocator" },
      { name: "description", content: "Manage your agency's land records and team." },
      { property: "og:title", content: "Agency portal — LandLocator" },
      { property: "og:description", content: "Manage your agency's land records and team." },
    ],
  }),
  component: clientPage(() => import("@/pages/agency/AgencyPortal"), { requireAuth: true }),
});
