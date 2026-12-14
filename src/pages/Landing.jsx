import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import { HowItWorks, Categories, Opportunities, Portfolios, CallToAction } from "../components/landing/Sections";
import Footer from "../components/landing/Footer";

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <Categories />
        <Opportunities />
        <Portfolios />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
