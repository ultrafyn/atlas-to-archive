import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/lands/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "My lands — LandLocator" },
      { name: "description", content: "All your saved land parcels." },
      { property: "og:title", content: "My lands — LandLocator" },
      { property: "og:description", content: "All your saved land parcels." },
    ],
  }),
  component: clientPage(() => import("@/pages/lands/LandsPage"), { requireAuth: true }),
});
