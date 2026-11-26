import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import GlobalSearchBox from "@/components/platform/GlobalSearchBox";

export default function SearchPage() {
  return (
    <main className="min-h-screen bg-paper">
      <Nav />
      <GlobalSearchBox />
      <Footer />
    </main>
  );
}
