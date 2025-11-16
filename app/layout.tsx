export const metadata = {
  title: "PDF to Study Notes",
  description: "Turn PDFs into point-wise notes for better studying.",
};

import "./globals.css";
import { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <h1>PDF ? Study Notes</h1>
            <p className="subtitle">Convert your PDFs into clear, concise bullet points</p>
          </header>
          <main>{children}</main>
          <footer className="footer">Built for fast studying</footer>
        </div>
      </body>
    </html>
  );
}
