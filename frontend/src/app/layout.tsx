import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Schoolly | Attendance portal",
  description: "A simple live attendance dashboard for schools and families.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
