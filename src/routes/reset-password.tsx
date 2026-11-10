import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "New password — LandLocator" },
      { name: "description", content: "Choose a new password for your LandLocator account." },
      { property: "og:title", content: "New password — LandLocator" },
      { property: "og:description", content: "Choose a new password for your LandLocator account." },
    ],
  }),
  component: clientPage(() => import("@/pages/auth/ResetPassword")),
});
