import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PolkadotProvider } from "@/lib/polkadot-provider.dedot";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DOBA - NFT Marketplace on Polkadot",
  description: "A modern NFT marketplace built with polkadot-ui components, featuring minting, trading, and auctions on Substrate chains.",
  keywords: ["NFT", "Marketplace", "Polkadot", "Substrate", "Web3", "Blockchain"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          <PolkadotProvider defaultNetworkId="paseo">
            {children}
          </PolkadotProvider>
        </Providers>
      </body>
    </html>
  );
}
