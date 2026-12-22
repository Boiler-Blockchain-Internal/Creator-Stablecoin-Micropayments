import type { Metadata } from "next";
import "./globals.css";
import { WalletProvider } from "@/lib/wallet";
import { AccountProvider } from "@/lib/account";
import { ContentProvider } from "@/lib/content";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Creator Support",
  description: "Support creators with small stablecoin payments.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#171914]">
        <AccountProvider>
          <ContentProvider>
            <WalletProvider>
              <Navbar />
              {children}
              <Footer />
            </WalletProvider>
          </ContentProvider>
        </AccountProvider>
      </body>
    </html>
  );
}
