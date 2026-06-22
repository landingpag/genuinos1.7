import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Genuinos Mid Agenda",
  description: "Agenda profesional para barberías con reservas, POS y lealtad."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
