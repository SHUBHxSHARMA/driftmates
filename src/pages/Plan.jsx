import EnquiryForm from "../components/EnquiryForm";
import Photo from "../components/Photo";
import Seo from "../components/Seo";
import { breadcrumb, organization } from "../seo";

export default function Plan() {
  return (
    <>
      <Seo
        title="Plan a Himalayan trip | Driftmates, Haldwani"
        description="Tell Driftmates who is coming. Ladakh, Spiti, Kumaon, Manali, Bhutan, or Annapurna. The desk in Haldwani answers on WhatsApp."
        path="/plan"
        image="/plan/hero.webp"
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            organization,
            breadcrumb([
              { name: "Home", path: "/" },
              { name: "Plan a journey", path: "/plan" },
            ]),
          ],
        }}
      />
      <header className="page-hero">
        <Photo
          src="/plan/hero.webp"
          alt="Driftmates riders and motorcycles on a high mountain road"
          sizes="100vw"
          max={1600}
          priority
        />
        <div className="shade" />
        <div className="wrap">
          <div className="crumbs">Plan</div>
          <h1>Tell us a little about you.</h1>
          <p>We reply within a day. A real person, not a bot.</p>
        </div>
      </header>
      <section className="plan-desk">
        <div className="wrap plan-desk-grid">
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}
