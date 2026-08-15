import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Unmark Text",
    short_name: "Unmark",
    description: "Inspect and remove invisible Unicode characters from text.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7f3",
    theme_color: "#f7f7f3",
    icons: [{ src: "/icon", sizes: "32x32", type: "image/png" }]
  };
}
