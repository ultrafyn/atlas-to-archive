import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Map — LandLocator" },
      { name: "description", content: "Find coordinates, draw boundaries and check land on the map." },
      { property: "og:title", content: "Map — LandLocator" },
      { property: "og:description", content: "Find coordinates, draw boundaries and check land on the map." },
    ],
  }),
  component: clientPage(() => import("@/pages/map/MapPage"), { requireAuth: true }),
});
