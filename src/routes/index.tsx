import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "LandLocator — Land boundary workspace" },
    { name: "description", content: "Map and manage your land boundaries with LandLocator." },
    { property: "og:title", content: "LandLocator — Land boundary workspace" },
    { property: "og:description", content: "Map and manage your land boundaries with LandLocator." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
