import { Link } from "react-router-dom";
import { address, destinations, email, googleReviews, journeys, phone, phoneHref, tripadvisor } from "../data";
import SocialLinks from "./SocialLinks";

const shortJourney = {
  "leh-ladakh-umling-la": "Umling La",
  bhutan: "Bhutan",
  "bhutan-bike": "Bhutan by bike",
  tawang: "Tawang & Kaziranga",
  "adi-kailash": "Adi Kailash by bike",
  "adi-kailash-car": "Adi Kailash & Om Parvat",
  "turtuk-bike": "Turtuk",
  "darma-panchachuli": "Darma Valley",
  "annapurna-base-camp": "Annapurna Base Camp",
  "sandakphu-phalut": "Sandakphu–Phalut",
  "munsiyari-johar": "Munsyari",
  "winter-spiti": "Winter Spiti",
  "summer-spiti": "Spiti Valley Bike",
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="foot-brand">
          <Link to="/" className="foot-logo">
            Driftmates
          </Link>
          <p>
            Small-group motorcycle expeditions, backpacking trips, and treks across the Himalaya.
            Every route is planned and recce’d on the ground.
          </p>
          <p>{address}</p>
          <SocialLinks />
        </div>
        <div>
          <h3>Journeys</h3>
          <ul>
            {journeys.map((j) => (
              <li key={j.slug}>
                <Link to={`/journeys/${j.slug}`}>{shortJourney[j.slug] || j.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Destinations</h3>
          <ul>
            {destinations.map((d) => (
              <li key={d.slug}>
                <Link to={`/destinations/${d.slug}`}>{d.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Contact</h3>
          <ul>
            <li><a href={phoneHref}>{phone}</a></li>
            <li><a href={`mailto:${email}`}>{email}</a></li>
            <li>
              <a href={googleReviews.href} target="_blank" rel="noreferrer">
                Google reviews
              </a>
            </li>
            <li>
              <a href={tripadvisor} target="_blank" rel="noreferrer">
                TripAdvisor
              </a>
            </li>
            <li><Link to="/inspiration">Inspiration & planning</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/careers">Careers</Link></li>
            <li><Link to="/plan">Plan a journey</Link></li>
            <li><Link to="/policies">Policies</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} Driftmates Adventure. All rights reserved.</span>
        <span>Haldwani · Uttarakhand</span>
      </div>
    </footer>
  );
}
