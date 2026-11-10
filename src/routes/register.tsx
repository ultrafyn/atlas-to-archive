import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Create account — LandLocator" },
      { name: "description", content: "Create a LandLocator account to save and verify land boundaries." },
      { property: "og:title", content: "Create account — LandLocator" },
      { property: "og:description", content: "Create a LandLocator account to save and verify land boundaries." },
    ],
  }),
  component: clientPage(() => import("@/pages/auth/Register")),
});
