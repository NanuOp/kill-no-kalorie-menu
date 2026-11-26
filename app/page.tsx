import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PizzaScroll from "@/components/PizzaScroll";
import HomeSections from "@/components/HomeSections";

export default function Page() {
  return (
    <main className="bg-paper">
      <Nav />
      <PizzaScroll />
      <HomeSections />
      <Footer />
    </main>
  );
}
