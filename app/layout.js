import { Inter } from "next/font/google";
import "./globals.css";
import { AppDataProvider } from "@/lib/AppDataContext";
import Shell from "@/components/Shell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "Command — Personal Operating System",
  description: "One instrument panel for every project, goal and hour you have.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <AppDataProvider>
          <Shell>{children}</Shell>
        </AppDataProvider>
      </body>
    </html>
  );
}
