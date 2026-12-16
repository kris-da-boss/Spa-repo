import Hero from "../components/Hero.jsx";
import Intro from "../components/Intro.jsx";
import FeaturedServices from "../components/FeaturedServices.jsx";
import Gallery from "../components/Gallery.jsx";
import WhyChooseUs from "../components/WhyChooseUs.jsx";
import Testimonials from "../components/Testimonials.jsx";
import CallToAction from "../components/CallToAction.jsx";

function Home() {
  return (
    <main>
      <Hero />
      <Intro />
      <FeaturedServices />
      <Gallery />
      <WhyChooseUs />
      <Testimonials />
      <CallToAction />
    </main>
  );
}

export default Home;
