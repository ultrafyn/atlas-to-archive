import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Reset password — LandLocator" },
      { name: "description", content: "Verify your email and choose a new LandLocator password." },
      { property: "og:title", content: "Reset password — LandLocator" },
      { property: "og:description", content: "Verify your email and choose a new LandLocator password." },
    ],
  }),
  component: clientPage(() => import("@/pages/auth/ForgotPassword")),
});
