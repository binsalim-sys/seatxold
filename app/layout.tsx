import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Seatbolt - Travel Booking Manager",
  description: "Manage your travel agency bookings and time limits",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
