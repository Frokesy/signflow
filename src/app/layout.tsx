import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/great-vibes/latin.css";
import "@fontsource/dancing-script/latin.css";
import "@fontsource/pacifico/latin.css";
import "@fontsource/caveat/latin.css";
import "./globals.css";
export const metadata = { title: "SignFlow | Sign PDFs privately" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
