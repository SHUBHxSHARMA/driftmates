import Seo from "../components/Seo";
import Photo from "../components/Photo";
import TripCard from "../components/TripCard";
import { journeys, photos } from "../data";
import { absolute, breadcrumb, organization } from "../seo";

export default function Journeys() {
  return (
    <>
      <Seo
        title="Himalayan trips | Driftmates"
        description="The routes Driftmates runs, with the published price and the day-by-day plan: Ladakh, Spiti, Munsyari, Darma Valley, Adi Kailash, Bhutan, and Annapurna."
        path="/journeys"
        image={photos.og}
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            organization,
            breadcrumb([
              { name: "Home", path: "/" },
              { name: "Journeys", path: "/journeys" },
            ]),
            {
              "@type": "ItemList",
              name: "Driftmates journeys",
              itemListElement: journeys.map((j, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: j.title,
                url: absolute(`/journeys/${j.slug}`),
              })),
            },
          ],
        }}
      />
      <header className="page-hero">
        <Photo
          src={photos.og}
          alt="Driftmates on the road"
          sizes="100vw"
          max={2400}
          priority
        />
        <div className="shade" />
        <div className="wrap">
          <div className="crumbs">Journeys</div>
          <h1>The departures</h1>
          <p>
            The routes Driftmates runs, with the published price and the day-by-day plan from the trip itself.
          </p>
        </div>
      </header>
      <section>
        <div className="wrap trip-grid">
          {journeys.map((j) => <TripCard key={j.slug} journey={j} />)}
        </div>
      </section>
    </>
  );
}
