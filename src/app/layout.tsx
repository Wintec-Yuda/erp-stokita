import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { connection } from "next/server";
import { Geist } from "next/font/google";
import { cn } from "@/shared/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "Stokita",
  description: "Mini ERP untuk distributor sembako",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Nonce CSP hanya bisa dipasang pada halaman yang dirender per request.
  await connection();

  return (
    <html lang="id" className={cn("font-sans", geist.variable)}>
      <body>
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
