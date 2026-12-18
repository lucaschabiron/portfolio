import "./globals.css";
import { getAlbums, getSite } from "@/lib/site";
import { DM_Sans } from "next/font/google";
import { Navbar } from "@/components/global/nav";
import FixedLogo from "@/components/global/FixedLogo";
import Footer from "@/components/global/Footer";
import { ThemeProvider } from "@/components/global/ThemeProvider";
import Analytics from "@/components/global/Analytics";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { identity: { title, description } } = await getSite();
  const { gallery } = await getAlbums();
  const preview = gallery.find(image => image.featured);
  return {
    metadataBase: new URL("https://lucaschabiron.com"),
    title,
    description,
    openGraph: {
      title, description,
      images: preview ? [{ url: preview.src, alt: preview.alt }] : [],
    },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const { identity } = await getSite();
  return (
    <html lang="en" className={`${dmSans.variable} font-sans`} suppressHydrationWarning>
      <body className="bg-neutral-50 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
        <Analytics />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex flex-col min-h-screen">
            <FixedLogo firstName={identity.firstName} lastName={identity.lastName} />
            <div className="flex justify-center container mx-auto p-4">
              <Navbar />
            </div>
            <main className="flex-1 flex flex-col">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
