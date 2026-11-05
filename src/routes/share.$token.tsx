import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/share/$token")({
  head: () => ({
    meta: [
      { title: "Shared land — LandLocator" },
      { name: "description", content: "View a land parcel boundary, size and verification status shared with you." },
      { property: "og:title", content: "Shared land — LandLocator" },
      { property: "og:description", content: "View a land parcel boundary, size and verification status shared with you." },
    ],
  }),
  component: clientPage(() => import("@/pages/share/SharedLandPage")),
});
