import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import "@/styles/globals.css";
export const metadata: Metadata = { title: { default:"EGTS | Engineering Group for Technical Services", template:"%s | EGTS" }, description:"Engineering Group for Technical Services — specialist equipment, parts and service for the work that moves Egypt." };
export default function RootLayout({children}:{children:ReactNode}){return <html lang="en"><body><Header/><main>{children}</main><Footer/></body></html>}
