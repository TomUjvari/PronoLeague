import type { Metadata } from "next";
import { Alfa_Slab_One, Archivo } from "next/font/google";
import { APP_NAME } from "@/lib/env";
import { AuthProvider } from "@/components/auth-provider";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const alfa = Alfa_Slab_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-alfa",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: APP_NAME,
  description:
    "Ligue de pronostics entre amis : pronostiquez le score des matchs, marquez des points et grimpez au classement de votre ligue.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${alfa.variable} ${archivo.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink antialiased">
        <AuthProvider>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <footer className="mt-auto border-t-2 border-ink bg-paper">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-1.5 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p>
                <span className="font-display text-[0.95rem] text-ink">PronoLeague</span> — ligue de
                pronostics entre amis.
              </p>
              <p className="font-semibold uppercase tracking-[0.08em]">
                Score exact 3 pts · Bonne issue 1 pt · Mauvaise issue 0 pt
              </p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
