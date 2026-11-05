import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/lands/")({
  head: () => ({
    meta: [
      { title: "My lands — LandLocator" },
      { name: "description", content: "All your saved land parcels." },
      { property: "og:title", content: "My lands — LandLocator" },
      { property: "og:description", content: "All your saved land parcels." },
    ],
  }),
  component: clientPage(() => import("@/pages/lands/LandsPage"), { requireAuth: true }),
});
