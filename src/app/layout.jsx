import "./globals.css";
//import "../App.css";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthProvider } from '../context/AuthContext';

import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: `Desenvolvimento de Software Sob Medida | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },

  description: SITE_DESCRIPTION,

  applicationName: SITE_NAME,
  creator: SITE_NAME,
  publisher: SITE_NAME,

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <AuthProvider>
          <Navbar />

          <div className="border-x-12 border-sky-800 dark:border-black pt-30 md:pt-23">
            {children}
          </div>

          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}