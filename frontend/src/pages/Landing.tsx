import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Capabilities from "@/components/landing/Capabilities";
import ClosingCta from "@/components/landing/ClosingCta";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <div id="how-it-works">
          <HowItWorks />
        </div>
        <div id="capabilities">
          <Capabilities />
        </div>
        <ClosingCta />
      </main>
      <Footer />
    </div>
  );
}
