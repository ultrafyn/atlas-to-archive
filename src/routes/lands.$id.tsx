import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/lands/$id")({
  head: () => ({
    meta: [
      { title: "Land details — LandLocator" },
      { name: "description", content: "Boundary, beacons, documents and history for a land parcel." },
      { property: "og:title", content: "Land details — LandLocator" },
      { property: "og:description", content: "Boundary, beacons, documents and history for a land parcel." },
    ],
  }),
  component: clientPage(() => import("@/pages/lands/LandDetailPage"), { requireAuth: true }),
});
