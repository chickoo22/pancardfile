import Client from "./Client";

export const metadata = {
  title: "Organize, Split, Rotate & Extract PDF Pages Free | PhotoReady India",
  description:
    "Rearrange, rotate, delete, or split PDF pages into separate files inside your browser with zero server uploads.",
  alternates: { canonical: "/tools/organize-pdf" },
  openGraph: {
    title: "Organize, Split, Rotate & Extract PDF | PhotoReady India",
    description:
      "Visual browser-only PDF organizer: reorder pages, rotate sideways scans, delete blank pages, or split into a ZIP.",
    url: "/tools/organize-pdf",
  },
};

export default function Page() {
  return <Client />;
}
