import Contact from "@/components/Contact";
import Faq from "@/components/Faq";
import Follower from "@/components/Follower";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import Loop from "@/components/Loop";
import Nav from "@/components/Nav";
import Problems from "@/components/Problems";
import Remote from "@/components/Remote";
import Services from "@/components/Services";
import Shell from "@/components/Shell";
import SmoothScroll from "@/components/SmoothScroll";

export default function Home() {
  return (
    <>
      <Intro />
      <SmoothScroll />
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <main id="main" className="overflow-x-clip">
        <Hero />
        <Services />
        <Loop />
        <Problems />
        <Remote />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Shell />
      <Follower />
    </>
  );
}
