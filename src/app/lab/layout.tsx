import type { Metadata } from "next";

/** Design prototypes. Not linked from the site and kept out of search. */
export const metadata: Metadata = {
  title: { default: "Lab", template: "%s · Lab · Dcode Labs" },
  robots: { index: false, follow: false },
};

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return children;
}
