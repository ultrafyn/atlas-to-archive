import { createFileRoute } from "@tanstack/react-router";
import { clientPage } from "@/lib/client-page";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — LandLocator" },
      { name: "description", content: "Verify your email and choose a new LandLocator password." },
      { property: "og:title", content: "Reset password — LandLocator" },
      { property: "og:description", content: "Verify your email and choose a new LandLocator password." },
    ],
  }),
  component: clientPage(() => import("@/pages/auth/ForgotPassword")),
});
