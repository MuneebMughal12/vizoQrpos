import "@fontsource-variable/dm-sans";
import "./style.css";
export const metadata = {
  robots: { index: false },
  description:
    "Try the full restaurant experience, from table ordering to checkout.",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
