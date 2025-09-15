import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header/Header";
import { MatAppProvider } from "@/context/MatAppContext";
import { Toaster } from "react-hot-toast";
import Footer from "@/components/Footer/Footer";
import WhatsappButton from "@/components/ui/whatsapp";
import NeedHelpMarquee from "@/components/NeedHelp/NeedHelp";
import ProfileViewListener from "@/components/ProfileViewListener/profileView";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "PahadiPhere.com",
  description: "Uttarakhand #No1 Matrimonial Service",
};

export default function RootLayout({ children }) {

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-pink-50`}
      >
        <MatAppProvider>
          <Header />
          <main className="pt-30">
            <Toaster
              position="top-center"
              reverseOrder={false}
              containerStyle={{
                top: 60,
                left: 20,
                bottom: 20,
                right: 20,
              }}
              toastOptions={{
                // Default options for all toasts
                style: {
                  // background: "#F4C8E1",
                  background: "white",
                  color: "#C6005C",
                  border: "2px solid #C6005C",
                  padding: "0.5rem 2rem",
                  fontSize: "1rem",
                },

                // Specific for success
                success: {
                  iconTheme: {
                    primary: "#10b981",
                    secondary: "#d1fae5",
                  },
                  style: {
                    background: "white",
                    color: "#065f46",
                    border: "1px solid #34d399",
                  },
                },

                // Specific for error
                error: {
                  // iconTheme: {
                  //   primary: "#ef4444",
                  //   secondary: "#fee2e2",
                  // },
                  style: {
                    background: "white",
                    color: "#C6005C",
                    border: "2px solid #C6005C",
                  },
                },

              }}
            />
            <ProfileViewListener />
            {children}
            <WhatsappButton />
          </main>
          <NeedHelpMarquee />
          <Footer />
        </MatAppProvider>
      </body>
    </html>
  );
}
