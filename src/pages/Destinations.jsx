import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
import Seo from "../components/Seo";
import Photo from "../components/Photo";
import DestinationSearch from "../components/DestinationSearch";
import { destinations } from "../data";

export default function Destinations() {
  return (
    <>
      <Seo
        title="Destinations | Driftmates"
        description="The regions Driftmates runs: Ladakh, Kumaon and Garhwal, Himachal and Spiti, Bhutan, Annapurna in Nepal, and safaris in Kenya and Tanzania."
        path="/destinations"
        image="/destinations/hero.webp"
      />
      <header className="page-hero">
        <Photo src="/destinations/hero.webp?v=2" alt="Prayer flags above Leh and the mountains" sizes="100vw" max={2400} priority style={{ objectPosition: "center 46%" }} />
        <div className="shade" />
        <div className="wrap">
          <div className="crumbs">Destinations</div>
          <h1>The map, kept small on purpose</h1>
          <p>
            We’d rather know a few regions deeply than list fifty we haven’t walked. These are the ones.
          </p>
        </div>
      </header>

      <section className="dest-search-band">
        <div className="wrap">
          <DestinationSearch placeholder="Search a destination, like Ladakh or Munsyari" />
        </div>
      </section>

      {destinations.map((d, i) => {
        const reverse = i % 2 === 1;
        return (
          <section key={d.slug} id={d.slug} className={i % 2 ? "band" : ""}>
            <Reveal className={`wrap story dest-row ${reverse ? "reverse" : ""}`}>
              <Link className="story-photo" to={`/destinations/${d.slug}`}>
                <Photo src={d.portrait || d.image} alt={`${d.name}, ${d.region}`} sizes="(max-width: 800px) 100vw, 560px" max={1200} />
                <span className="enter-tag">Enter {d.name}</span>
              </Link>
              <div className="dest-copy">
                <p className="kicker">{d.region}</p>
                <h2>
                  <Link to={`/destinations/${d.slug}`}>{d.name}</Link>
                </h2>
                <p>{d.blurb}</p>
                <ul className="dest-points">
                  {d.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
                <p>Ideal length · {d.ideal}</p>
                <div className="j-actions">
                  <Link className="btn" to={`/plan?journey=${d.slug}`}>Talk to team</Link>
                  <Link className="btn line" to={`/destinations/${d.slug}`}>
                    Itinerary in {d.name}
                  </Link>
                </div>
              </div>
            </Reveal>
          </section>
        );
      })}
    </>
  );
}
