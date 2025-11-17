import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { EthereumProvider, MOONBASE_ALPHA } from "@/lib/ethereum-provider";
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
  title: "DOBA - Music NFT Marketplace on Moonbeam",
  description: "A modern music NFT marketplace built on Moonbase Alpha featuring ERC-721 music NFTs with EIP-2981 royalties, minting, streaming, and trading.",
  keywords: ["Music NFT", "Marketplace", "Audio", "Moonbeam", "Moonbase Alpha", "EVM", "Ethereum", "Web3", "Blockchain", "Music"],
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
          <EthereumProvider defaultNetwork={MOONBASE_ALPHA}>
            {children}
          </EthereumProvider>
        </Providers>
      </body>
    </html>
  );
}
