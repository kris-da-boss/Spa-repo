import Container from "../components/Container.jsx";
import Button from "../components/Button.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

function Home() {
  return (
    <main className="py-16">
      <Container>
        <SectionHeading
          eyebrow="Welcome"
          title="Serenity Wellness and Relaxation"
          subtitle="Design system test. The real hero section arrives in Phase 3."
        />
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button to="/booking">Book an Appointment</Button>
          <Button to="/services" variant="outline">
            Explore Services
          </Button>
        </div>
      </Container>
    </main>
  );
}

export default Home;
