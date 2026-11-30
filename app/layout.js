import { Inter, JetBrains_Mono } from "next/font/google";
import ClientOnlyLoader from "../components/ClientOnlyLoader";
import "@/styles/globals.scss";
import { themeInitScript } from "@/lib/theme/themeScript";

const inter = Inter({ subsets: ["latin", "latin-ext"], weight: ["300", "400", "500", "600", "700"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const metadata = {
  title: {
    default: "FABRIC Portal",
    template: "%s | FABRIC Portal",
  },
  description: "FABRIC is a unique national research infrastructure to enable cutting-edge and exploratory research at-scale in networking, cybersecurity, distributed computing, storage, virtual reality, 5G, machine learning, and science applications.",
  icons: {
    icon: "/fabric.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} data-bs-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={inter.className}>
        <ClientOnlyLoader>
          {children}
        </ClientOnlyLoader>
      </body>
    </html>
  );
}
