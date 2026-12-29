import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
import Seo from "../components/Seo";
import EnquiryForm from "../components/EnquiryForm";
import SocialLinks from "../components/SocialLinks";
import OfficeMap from "../components/OfficeMap";
import GoogleReviews from "../components/GoogleReviews";
import Credentials from "../components/Credentials";
import JoinStrip from "../components/JoinStrip";
import Photo from "../components/Photo";
import DestinationSearch from "../components/DestinationSearch";
import { organization } from "../seo";
import {
  address,
  beliefs,
  destinations,
  email,
  journeys,
  phone,
  googleReviews,
  phoneHref,
  reviews,
  steps,
  whatsapp,
  whatsappNumber,
} from "../data";

const joining = [
  ...journeys.filter((item) => item.place === "uttarakhand" || item.place === "himachal"),
  ...journeys.filter((item) => item.place !== "uttarakhand" && item.place !== "himachal"),
];

const thoughts = beliefs;

export default function Home() {
  return (
    <div className="home">
      <Seo
        title="Driftmates Adventure | Himalayan Bike Expeditions & Treks"
        description="Motorcycle, backpacking, and trek departures in Ladakh, Spiti, Kumaon, Bhutan, and Annapurna. Driftmates, Haldwani."
        path="/"
        image="/home/hero.webp"
        imageAlt="Terraced green hills and cloud in the Kumaon Himalaya"
        imageWidth={1800}
        imageHeight={2400}
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            organization,
            {
              "@type": "WebSite",
              "@id": "https://driftmates.com/#website",
              url: "https://driftmates.com",
              name: "Driftmates",
              alternateName: "Driftmates Adventure",
              publisher: { "@id": "https://driftmates.com/#organization" },
            },
          ],
        }}
      />
      <section className="hero">
        <Photo
          className="hero-img"
          src="/home/hero.webp"
          alt="Terraced green hills and cloud in the Kumaon Himalaya"
          width={1800}
          height={2400}
          style={{ objectPosition: "center 42%" }}
          sizes="100vw"
          max={2400}
          priority
        />
        <div className="hero-shade" />
        <div className="hero-copy">
          <div className="pill">✦ This isn’t just a trip</div>
          <h1>
            Small groups. Honest plans.
            <br /> Straight answers before you book.
          </h1>
          <p className="lede">
            Driftmates is a community of travellers and local experts building journeys from
            Uttarakhand to Ladakh, Sikkim and Bhutan. Small-group treks. Backpacking trips.
            Motorcycle expeditions. Safaris. Or a trip planned around you. Always with people
            who call these places home and help you plan, travel and experience them, not just
            pass through.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/#states">Choose a state</Link>
            <Link className="btn ghost" to="/plan">Plan my journey</Link>
          </div>
        </div>
      </section>

      <section className="statement">
        <div className="wrap hold">
          <Reveal className="hold-photo">
            <Photo src="/home/help-is-never-far.webp" alt="A group helping one another up a ridge at sunset" sizes="(max-width: 800px) 100vw, 1100px" max={1400} />
          </Reveal>
          <div className="hold-copy">
            <div className="hold-grid">
              {thoughts.map((idea, i) => (
                <Reveal as="article" delay={i * 70} key={idea.text}>
                  <span>0{i + 1}</span>
                  {idea.title ? <h3>{idea.title}</h3> : null}
                  <p>{idea.text}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="hold-action">
              <Link className="btn" to="/about">How we travel</Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="departures">
        <div className="wrap">
          <div className="join-head">
            <Reveal className="center">
              <p className="kicker">Departures</p>
              <h2>Trips people are joining</h2>
              <p>The length and the price, as printed on the trip.</p>
            </Reveal>
          </div>
          <JoinStrip items={joining} />
        </div>
      </section>

      <section className="band" id="states">
        <div className="wrap">
          <Reveal className="section-head center">
            <div className="dots">Uttarakhand · Himachal · Ladakh · Bhutan · Nepal · Africa</div>
            <h2>The regions we keep returning to</h2>
            <p>
              Discover what sits past the usual trail. Local guides and expedition leads who
              know the passes, the villages, and the days worth protecting.
            </p>
            <DestinationSearch placeholder="Search a destination, like Ladakh or Munsyari" />
          </Reveal>
          <div className="dest-grid">
            {destinations.map((d, i) => (
              <Reveal as="article" className="dest-card" delay={(i % 3) * 90} key={d.slug} id={d.slug}>
                <Link to={`/destinations/${d.slug}`} className="dest-photo">
                  <Photo src={d.image} alt={d.name} sizes="(max-width: 720px) 100vw, 420px" max={800} />
                </Link>
                <div className="dest-body">
                  <h3>{d.name}</h3>
                  <p className="kicker">Highlights</p>
                  <ul>
                    {d.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                  <div className="meta-row">
                    <span>Ideal · {d.ideal}</span>
                    <span>Routes shaped around you</span>
                  </div>
                  <Link className="btn" to={`/destinations/${d.slug}`}>See the trips</Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="guest-notes" id="reviews">
        <div className="wrap">
          <div className="section-head center">
            <p className="kicker">Guest notes</p>
            <h2>Stories from the trail</h2>
            <p className="review-summary">
              {googleReviews.rating} ★ on Google, from {googleReviews.count} travellers.{" "}
              <a href={googleReviews.href} target="_blank" rel="noreferrer">
                Read all the reviews →
              </a>
            </p>
          </div>
        </div>
        <GoogleReviews items={reviews} />
      </section>

      <Credentials />

      <section className="plan-how">
        <div className="wrap plan-split">
          <Reveal>
            <p className="kicker">From first call to the last pass</p>
            <h2>How we plan your journey</h2>
            <p>
              From your first hello to the last evening on the trail, we make planning feel as
              effortless as the journey itself.
            </p>
            <Link className="btn" to="/plan">Let’s begin</Link>
          </Reveal>
          <div>
            <ol className="plan-steps">
              {steps.map((step, i) => (
                <Reveal as="li" delay={i * 80} key={step.n}>
                  <span>{step.n}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
            <p className="plan-pay">Pay 30% to confirm. The rest is due 30 days before you go.</p>
          </div>
        </div>
      </section>

      <section id="contact">
        <div className="wrap contact-grid">
          <Reveal>
            <p className="kicker">Contact</p>
            <h2>Tell us a little about you.</h2>
            <p>We reply within a day. A real person, not a bot.</p>
            <EnquiryForm />
          </Reveal>
          <Reveal delay={80}>
            <div className="desk-card">
              <h3>Or reach the desk directly</h3>
              <p><a href={phoneHref}>{phone}</a></p>
              <p><a href={`mailto:${email}`}>{email}</a></p>
              <p>
                <a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp {whatsappNumber}</a>
              </p>
              <SocialLinks />
              <p>{address}</p>
            </div>
            <OfficeMap />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
