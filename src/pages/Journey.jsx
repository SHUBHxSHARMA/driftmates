import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EnquiryForm from "../components/EnquiryForm";
import RouteTraveller from "../components/RouteTraveller";
import RouteOverview from "../components/RouteOverview";
import SeasonBox from "../components/SeasonBox";
import Seo from "../components/Seo";
import Photo from "../components/Photo";
import TripCard from "../components/TripCard";
import { destinations, getJourney, journeys } from "../data";
import { routeFor } from "../routeStops";
import { breadcrumb, journeyDescription, organization } from "../seo";

const seoDescriptions = {
  "munsiyari-johar": "Six days in Kumaon toward Munsyari and the Panchachuli, starting in Delhi. The Gori Ganga valley, Khuliya Top, and the town also written Munsiyari.",
  "darma-panchachuli": "Darma Valley, in eastern Kumaon, where the road in matters as much as the destination. Six days and five nights from Delhi. From ₹25,999.",
  "adi-kailash": "A motorcycle expedition from Haldwani through Kumaon to Adi Kailash, Om Parvat, and Darma Valley. Nine days and eight nights. From ₹31,999.",
  "adi-kailash-car": "A road expedition into the eastern Kumaon Himalaya for Adi Kailash, Om Parvat, and Darma Valley. Seven days from Delhi. From ₹37,999.",
  "winter-spiti": "Winter in Kinnaur and Spiti, when the valley takes on a different character. Eight days and seven nights from Kashmere Gate, Delhi. From ₹25,999.",
  "summer-spiti": "A bike expedition through Kinnaur and Spiti: forested valleys, monasteries, and high villages. Nine days from Delhi. From ₹27,999.",
  "leh-ladakh-umling-la": "Ladakh beyond Leh, on the mountain roads toward Umling La. Eight days, Leh to Leh, from the airport. From ₹34,999.",
  "turtuk-bike": "A Ladakh motorcycle route north through Nubra Valley to Turtuk. Seven days, Leh to Leh. From ₹29,999.",
  "bhutan": "Bhutan by road from Bagdogra: dzongs, valleys, and days with room to breathe. Eight days and seven nights. From ₹42,999.",
  "bhutan-bike": "A motorcycle expedition through Bhutan from Bagdogra, among dzongs and mountain valleys. Eight days. From ₹39,999.",
  "tawang": "A road journey from Guwahati up to Tawang, then down to the grasslands of Kaziranga. Ten days and nine nights. From ₹32,999.",
  "annapurna-base-camp": "Ten days from Pokhara to Annapurna Base Camp at 4,130 m, through Gurung villages and the Modi Khola valley. From ₹49,999.",
  "sandakphu-phalut": "Seven days on the Singalila Ridge, about 68 km, from NJP over Phalut at 3,600 m and Sandakphu at 3,636 m. From ₹22,999.",
};

function Lines({ text }) {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  return (
    <div className="day-copy">
      {lines.map((line, i) => (
        <p key={i}>{line.replace(/^[-–]\s*/, "")}</p>
      ))}
    </div>
  );
}

function isCopyHeading(line) {
  const text = line.trim();
  return text.length > 0 && text.length <= 52 && !/[.!?]$/.test(text);
}

function isStackedTitle(line) {
  const text = line.trim();
  if (text.length > 72 || text.includes(",")) return false;
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  return sentences.length >= 2 && sentences.length <= 4 && sentences.every((part) => part.length <= 40 && /[.!?]$/.test(part));
}

function isClosingSignOff(line) {
  const text = line.trim();
  return text === "Travel the Himalayas. Know them beyond the map."
    || text === "Driftmates – Himalayan Expeditions & Journeys";
}

function isClosingHeading(line) {
  const text = line.trim();
  if (isClosingSignOff(text)) return false;
  if (isCopyHeading(text)) return true;
  return text.length > 0 && text.length <= 52 && text.endsWith(".") && !text.includes(",") && text.split(/\s+/).length <= 10;
}

function ChapterColumn({ heading, list }) {
  return (
    <div className="chapter-col">
      {heading && <h3>{heading}</h3>}
      <ul>
        {list.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

function ChapterBody({ parts }) {
  const nodes = [];
  let i = 0;
  while (i < parts.length) {
    const part = parts[i];
    if (part.h && parts[i + 1]?.p && !parts[i + 1].list) {
      const roles = [];
      while (parts[i]?.h && parts[i + 1]?.p && !parts[i + 1].list) {
        roles.push({ h: parts[i].h, p: parts[i + 1].p });
        i += 2;
      }
      nodes.push(
        <div className={`chapter-roles${roles.length === 4 ? " is-four" : ""}`} key={`roles-${i}`}>
          {roles.map((role) => (
            <article key={role.h}>
              <h3>{role.h}</h3>
              <p>{role.p}</p>
            </article>
          ))}
        </div>
      );
      continue;
    }
    if (part.h && parts[i + 1]?.list) {
      const columns = [];
      while (parts[i]?.h && parts[i + 1]?.list) {
        columns.push(<ChapterColumn key={`col-${i}`} heading={parts[i].h} list={parts[i + 1].list} />);
        i += 2;
      }
      nodes.push(columns.length > 1
        ? <div className="chapter-split" key={`split-${i}`}>{columns}</div>
        : columns[0]);
      continue;
    }
    if (part.strong) {
      nodes.push(<p key={i}><strong>{part.strong}</strong>{part.p ? ` ${part.p}` : ""}</p>);
    } else if (part.h) {
      nodes.push(<h3 key={i}>{part.h}</h3>);
    } else if (part.list) {
      nodes.push(<ChapterColumn key={i} list={part.list} />);
    } else {
      nodes.push(<p key={i}>{part.p}</p>);
    }
    i += 1;
  }
  return <div className="prose chapter-copy">{nodes}</div>;
}

function Chapters({ journey, after }) {
  const items = (journey.chapters || []).filter((chapter) => (chapter.after || "days") === after);
  if (!items.length) return null;
  const blocks = [];
  let i = 0;
  while (i < items.length) {
    const chapter = items[i];
    if (chapter.row) {
      const row = [];
      const key = chapter.row;
      while (items[i]?.row === key) {
        row.push(items[i]);
        i += 1;
      }
      blocks.push(
        <section key={key}>
          <div className="wrap companion-grid is-three">
            {row.map((item) => (
              <article key={item.title}>
                <h2>{item.title}</h2>
                <ChapterBody parts={item.parts} />
              </article>
            ))}
          </div>
        </section>
      );
      continue;
    }
    blocks.push(
      <section key={chapter.title}>
        <div className="wrap">
          <div className={chapter.box ? "chapter-box" : undefined}>
            <div className="section-head">
              <h2>{chapter.title}</h2>
            </div>
            <ChapterBody parts={chapter.parts} />
          </div>
        </div>
      </section>
    );
    i += 1;
  }
  return blocks;
}

function DayCopy({ text }) {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const nodes = [];
  let list = [];
  let points = [];
  let highlights = false;
  const flush = () => {
    if (!list.length) return;
    const items = list;
    list = [];
    nodes.push(
      <ul key={`list-${nodes.length}`}>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    );
  };
  const flushPoints = () => {
    if (!points.length) return;
    const items = points;
    points = [];
    nodes.push(
      <ul className="day-points" key={`points-${nodes.length}`}>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    );
  };
  lines.forEach((line, i) => {
    if (/^day highlights$/i.test(line)) {
      flush();
      flushPoints();
      highlights = true;
      nodes.push(<h4 key={`h-${i}`}>{line}</h4>);
      return;
    }
    if (highlights) {
      const next = lines[i + 1] || "";
      const nextPair = labelSplit(next);
      const closesList = /^(overnight|meals|travel|transport)$/i.test(nextPair?.label || "");
      const startsFacts = Boolean(labelSplit(line)?.value) || (isCopyHeading(line) && Boolean(nextPair?.value) && !closesList);
      if (startsFacts) {
        highlights = false;
        flushPoints();
      } else {
        points.push(line.replace(/^[-–•]\s+/, ""));
        return;
      }
    }
    const bullet = line.match(/^[-–•]\s+(.*)/);
    if (bullet) {
      list.push(bullet[1]);
      return;
    }
    flush();
    const pair = labelSplit(line);
    const metaLabel = pair?.value && pair.label.length <= 32 && pair.label.split(/\s+/).length <= 4;
    if (metaLabel) {
      nodes.push(
        <p className="day-meta" key={`meta-${i}`}>
          <b>{pair.label}: </b>
          {pair.value}
        </p>
      );
      return;
    }
    const openingTitle = i === 0 && line.length <= 90 && !/[.!?]$/.test(line);
    if (isCopyHeading(line) || openingTitle || (i === 0 && isStackedTitle(line))) {
      nodes.push(<h4 key={`h-${i}`}>{line}</h4>);
      return;
    }
    nodes.push(<p key={`p-${i}`}>{line}</p>);
  });
  flush();
  flushPoints();
  return <div className="day-copy">{nodes}</div>;
}

function cleanLine(raw) {
  return raw.trim().replace(/^[*#]\s*/, "").replace(/^[-–]\s*/, "").trim();
}

function bareTitle(text) {
  return text.length > 0 && text.length <= 46 && !text.includes(":") && !text.endsWith(".");
}

function labelSplit(text) {
  const cut = text.indexOf(":");
  if (cut < 2 || cut > 72) return null;
  return {
    label: text.slice(0, cut).trim(),
    value: text.slice(cut + 1).trim().replace(/^[-–]\s*/, ""),
  };
}

function policyBlocks(items) {
  const lines = items.map(cleanLine).filter(Boolean);
  const isPair = (text) => Boolean(labelSplit(text)?.value);
  const isLabel = (text) => Boolean(text) && text.endsWith(":") && text.length <= 72;
  const isWindowTitle = (index) => {
    const text = lines[index];
    if (!bareTitle(text) || text.includes("(")) return false;
    if (/^\d/.test(text) && !/before|days/i.test(text)) return false;
    const next = lines[index + 1] || "";
    if (isPair(next)) return true;
    const words = text.split(/\s+/).length;
    if (words > 4) return false;
    const after = lines[index + 2] || "";
    if (bareTitle(next) && isPair(after)) return true;
    return words <= 3 && isLabel(next);
  };

  const blocks = [];
  let bullets = [];
  let windowGroup = null;
  let notes = null;
  const flushBullets = () => {
    if (!bullets.length) return;
    blocks.push({ type: "bullets", items: bullets });
    bullets = [];
  };
  const flushWindow = () => {
    if (!windowGroup) return;
    if (windowGroup.rows.length) blocks.push(windowGroup);
    else blocks.push({ type: "title", label: windowGroup.label });
    windowGroup = null;
  };
  const flushNotes = () => {
    if (!notes) return;
    blocks.push(notes);
    notes = null;
  };

  lines.forEach((text, index) => {
    if (isLabel(text)) {
      flushBullets();
      flushWindow();
      flushNotes();
      notes = { type: "notes", label: text.slice(0, -1).trim(), items: [], open: true };
      return;
    }
    const pair = labelSplit(text);
    if (pair?.value) {
      flushBullets();
      if (notes && !notes.items.length) {
        windowGroup = { type: "window", label: notes.label, rows: [pair] };
        notes = null;
        return;
      }
      flushNotes();
      if (windowGroup) windowGroup.rows.push(pair);
      else blocks.push({ type: "row", ...pair });
      return;
    }
    if (isWindowTitle(index)) {
      flushBullets();
      flushNotes();
      flushWindow();
      windowGroup = { type: "window", label: text, rows: [] };
      return;
    }
    if (windowGroup && !windowGroup.rows.length) {
      notes = { type: "notes", label: windowGroup.label, items: [text] };
      windowGroup = null;
      return;
    }
    if (windowGroup && !text.endsWith(".") && text.length <= 90) {
      windowGroup.rows.push({ label: "", value: text });
      return;
    }
    flushWindow();
    const words = text.split(/\s+/).length;
    const next = lines[index + 1] || "";
    const sectionTitle = bareTitle(text) && words <= 6 && (next.endsWith(".") || next.length > 80);
    if (notes?.open && sectionTitle) {
      flushNotes();
      notes = { type: "notes", label: text, items: [], open: true };
      return;
    }
    const continues = !text.endsWith(".") && text.length <= 90;
    if (notes && (notes.open || continues)) {
      notes.items.push(text);
      return;
    }
    if (notes) flushNotes();
    if (sectionTitle) {
      flushBullets();
      notes = { type: "notes", label: text, items: [], open: true };
      return;
    }
    const last = blocks[blocks.length - 1];
    if (last?.type === "row" && continues) {
      blocks.pop();
      notes = { type: "notes", label: last.label, items: [last.value, text].filter(Boolean) };
      return;
    }
    bullets.push(text);
  });
  flushBullets();
  flushWindow();
  flushNotes();
  return blocks;
}

function PolicyList({ items }) {
  const blocks = policyBlocks(items);
  const nodes = [];
  let windows = [];
  const flushWindows = () => {
    if (!windows.length) return;
    nodes.push(
      <div className="policy-windows inclusion-block is-wide" key={`windows-${nodes.length}`}>
        {windows.map((group) => (
          <div className="policy-window" key={group.label}>
            <h3>{group.label}</h3>
            {group.rows.map((row, i) => (
              <p key={`${row.label}-${i}`}>
                {row.label ? <b>{row.label}</b> : null}
                <span>{row.value}</span>
              </p>
            ))}
          </div>
        ))}
      </div>
    );
    windows = [];
  };

  blocks.forEach((block, index) => {
    if (block.type === "window") {
      const card = /before departure/i.test(block.label);
      if (card) {
        windows.push(block);
        return;
      }
      flushWindows();
      const longRows = block.rows.length > 4 || block.rows.some((row) => row.value.length > 80);
      nodes.push(
        <div className={longRows ? "inclusion-block is-wide" : "inclusion-block"} key={`window-${index}`}>
          <h3>{block.label}</h3>
          {block.rows.map((row, i) => (
            <p className="policy-row" key={`${row.label}-${i}`}>
              {row.label ? <b>{row.label}</b> : null}
              <span>{row.value}</span>
            </p>
          ))}
        </div>
      );
      return;
    }
    flushWindows();
    if (block.type === "title") {
      nodes.push(<h3 className="inclusion-block" key={`title-${index}`}>{block.label}</h3>);
      return;
    }
    if (block.type === "row") {
      nodes.push(
        <p className={block.value.length > 90 ? "policy-row inclusion-block is-wide" : "policy-row inclusion-block"} key={`row-${index}`}>
          <b>{block.label}</b>
          <span>{block.value}</span>
        </p>
      );
      return;
    }
    const list = block.items || [];
    const columns = list.length > 4;
    nodes.push(
      <div className={columns ? "inclusion-block is-wide" : "inclusion-block"} key={`list-${index}`}>
        {block.label && <h3>{block.label}</h3>}
        {list.length > 0 && (
          <ul className={columns ? "check check-cols" : "check"}>
            {list.map((item, i) => <li key={`${item}-${i}`}>{item}</li>)}
          </ul>
        )}
      </div>
    );
  });
  flushWindows();
  return nodes;
}

function policyRows(journey) {
  const rows = [];
  const facts = [];
  if (journey.included?.length) facts.push({ title: "Included", items: journey.included });
  if (journey.notIncluded?.length) facts.push({ title: "Not included", items: journey.notIncluded });
  if (facts.length) rows.push(facts);

  const payment = journey.payment?.length ? { title: "Payment", items: journey.payment } : null;
  const cancellation = journey.cancellation?.length ? { title: "Cancellation", items: journey.cancellation } : null;
  if (payment && cancellation && journey.cancellation.length <= 8) rows.push([payment, cancellation]);
  else {
    if (payment) rows.push([payment]);
    if (cancellation) rows.push([cancellation]);
  }
  if (journey.terms?.length) rows.push([{ title: "Terms", items: journey.terms }]);
  return rows;
}

function PolicyBoard({ rows }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const fit = () => {
      root.querySelectorAll(".policy-boxes").forEach((row) => {
        const scrolls = [...row.querySelectorAll(".policy-scroll")];
        if (!scrolls.length) return;
        scrolls.forEach((el) => { el.style.height = "auto"; });
        const stacked = getComputedStyle(row).gridTemplateColumns.split(" ").length < 2;
        if (stacked) {
          scrolls.forEach((el) => { el.style.height = `${Math.min(340, el.scrollHeight)}px`; });
          return;
        }
        const height = Math.min(340, Math.max(...scrolls.map((el) => el.scrollHeight)));
        scrolls.forEach((el) => { el.style.height = `${height}px`; });
      });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [rows]);

  if (!rows.length) return null;

  return (
    <div ref={ref}>
      {rows.map((row) => (
        <div className={`policy-boxes${row.length === 1 ? " is-single" : ""}`} key={row.map((box) => box.title).join("-")}>
          {row.map((box) => (
            <article className="policy-box" key={box.title}>
              <h2>{box.title}</h2>
              <div className="policy-scroll">
                <PolicyList items={box.items} />
              </div>
            </article>
          ))}
        </div>
      ))}
    </div>
  );
}

function CoverGlyph({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    width: 18,
    height: 18,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  if (name === "bus" || name === "van") {
    return (
      <svg {...common}>
        <rect x="3" y="6" width="18" height="10" rx="2" />
        <path d="M3 11h18M7 16v2M17 16v2" />
      </svg>
    );
  }
  if (name === "bed") {
    return (
      <svg {...common}>
        <path d="M3 18V8M3 14h18v4M7 14v-3h6v3" />
      </svg>
    );
  }
  if (name === "meal") {
    return (
      <svg {...common}>
        <path d="M6 8h9v6a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4V8zM15 9h2.2a2 2 0 0 1 0 4H15" />
      </svg>
    );
  }
  if (name === "guide" || name === "porter") {
    return (
      <svg {...common}>
        <circle cx="12" cy="8" r="3" />
        <path d="M6 19c1.2-3 3.2-4.5 6-4.5s4.8 1.5 6 4.5" />
      </svg>
    );
  }
  if (name === "sight") {
    return (
      <svg {...common}>
        <path d="M4 18l6-8 3 4 2-2 5 6" />
      </svg>
    );
  }
  if (name === "team") {
    return (
      <svg {...common}>
        <path d="M8 7h8v13H8zM10 7V5h4v2M10 11h4M10 14h4" />
      </svg>
    );
  }
  if (name === "bag") {
    return (
      <svg {...common}>
        <path d="M6 8h12v12H6zM9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
    );
  }
  if (name === "shield") {
    return (
      <svg {...common}>
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
      </svg>
    );
  }
  if (name === "ticket") {
    return (
      <svg {...common}>
        <path d="M4 8h16v8H4zM9 8v8" />
      </svg>
    );
  }
  if (name === "tip") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="7" />
        <path d="M12 8v8M9.5 10.2c.4-1 1.2-1.5 2.5-1.5 1.5 0 2.4.8 2.4 1.9 0 2.6-4.8 1.4-4.8 3.6 0 1 .9 1.8 2.4 1.8 1.3 0 2.2-.6 2.6-1.6" />
      </svg>
    );
  }
  if (name === "extra") {
    return (
      <svg {...common}>
        <path d="M5 6h14v14H5zM5 10h14M8 4v4M16 4v4" />
      </svg>
    );
  }
  if (name === "weather") {
    return (
      <svg {...common}>
        <path d="M7 17h10a4 4 0 0 0 .4-8 5 5 0 0 0-9.6 1.4A3.5 3.5 0 0 0 7 17z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M6 6h12v12H6zM9 12h6" />
    </svg>
  );
}

function CoverBoard({ included = [], excluded = [] }) {
  const includedIcons = ["bus", "van", "bed", "meal", "guide", "sight", "team"];
  const excludedIcons = ["meal", "bag", "shield", "ticket", "porter", "tip", "extra", "weather", "other"];
  const panels = [
    {
      key: "included",
      kicker: "Included",
      items: included,
      icons: includedIcons,
      tone: "is-included",
    },
    {
      key: "excluded",
      kicker: "Excluded",
      items: excluded,
      icons: excludedIcons,
      tone: "is-excluded",
    },
  ];
  return (
    <div className="cover-grid">
      {panels.map((panel) => (
        <article className={`cover-panel ${panel.tone}`} key={panel.key}>
          <div className="cover-head">
            <p className="kicker">{panel.kicker}</p>
          </div>
          <div className="cover-rows">
            {panel.items.map((item, index) => (
              <p className="cover-row" key={item}>
                <span className="cover-icon"><CoverGlyph name={panel.icons[index] || "other"} /></span>
                <span>{item}</span>
              </p>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function BestTime({ visit }) {
  return (
    <section id="visit">
      <div className="wrap">
        <div className="section-head center">
          <p className="kicker">The year</p>
          <h2>{visit.heading || "Best time to visit"}</h2>
          {visit.intro && <p className="visit-intro">{visit.intro}</p>}
        </div>
        <div className="visit-months">
          <div className="month-row">
            {visit.months.map((month) => (
              <span className={`month-pill is-${month.tone}`} key={month.m}>{month.m}</span>
            ))}
          </div>
          {visit.key && <p className="visit-key">{visit.key}</p>}
        </div>
        <div className={`season-board${visit.seasons.length === 3 ? " is-three" : visit.seasons.length === 5 ? " is-five" : visit.seasons.length > 6 ? " is-many" : ""}`}>
          {visit.seasons.map((season) => (
            <article className={`visit-panel is-${season.tone}`} key={season.title}>
              <h3>{season.title}</h3>
              {season.when && <p className="season-when">{season.when}</p>}
              {season.tone === "closed" && <p className="season-flag">Not recommended</p>}
              <div className="visit-copy">
                <Lines text={season.d} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Planning({ plan }) {
  if (!plan?.items?.length) return null;
  return (
    <section>
      <div className="wrap">
        <div className="section-head center">
          <h2>{plan.heading}</h2>
        </div>
        <div className="plan-grid">
          {plan.items.map((item) => (
            <article key={item.t}>
              <h3>{item.t}</h3>
              <Lines text={item.d} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Companions({ items, layout }) {
  return (
    <section>
      <div className={`wrap companion-grid${layout === "stack" ? " is-stack" : ""}`}>
        {items.map((item) => (
          <article key={item.t}>
            <h2>{item.t}</h2>
            {item.parts ? <ChapterBody parts={item.parts} /> : <Lines text={item.d} />}
          </article>
        ))}
      </div>
    </section>
  );
}

function stopName(title) {
  const clean = title.replace(/\(.*?\)/g, "").replace(/\|/g, " – ").trim();
  const parts = clean.split(/\s+(?:to|→)\s+/i);
  return (parts.at(-1) || clean).trim();
}

function RouteTrack({ days }) {
  const [progress, setProgress] = useState(0);
  const [compact, setCompact] = useState(false);
  const trackRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const measure = () => {
      const track = trackRef.current;
      if (track) {
        const stickyTop = parseFloat(getComputedStyle(track).top) || 0;
        const stuck = track.getBoundingClientRect().top <= stickyTop + 2;
        setCompact(stuck);
      }
      if (reduce) return;
      const nodes = [...document.querySelectorAll("[data-day]")];
      if (!nodes.length) return;
      const start = nodes[0].getBoundingClientRect().top + window.scrollY;
      const end = nodes.at(-1).getBoundingClientRect().bottom + window.scrollY;
      const y = window.scrollY + window.innerHeight * 0.42;
      const next = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
      setProgress(next);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [days]);

  const active = Math.min(days.length - 1, Math.floor(progress * days.length));

  return (
    <div ref={trackRef} className={`route-track${compact ? " is-compact" : ""}`} aria-hidden="true">
      <div className="route-line">
        <span className="route-line-fill" style={{ width: `${progress * 100}%` }} />
        <span className="route-vehicle" style={{ left: `${progress * 100}%` }}>
          <RouteTraveller />
        </span>
      </div>
      <div className="route-stops">
        {days.map((day, i) => (
          <span key={`${day.n}-${day.t}`} className={i === active ? "is-active" : ""}>
            {stopName(day.t)}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Journey() {
  const { slug } = useParams();
  const journey = getJourney(slug);
  const [open, setOpen] = useState(-1);
  const description = journey ? seoDescriptions[journey.slug] || journeyDescription(journey) : "";
  const jsonLd = useMemo(() => {
    if (!journey) return null;
    const path = `/journeys/${journey.slug}`;
    const graph = [
      organization,
      breadcrumb([
        { name: "Home", path: "/" },
        { name: journey.destination, path: destinations.some((item) => item.slug === journey.place) ? `/destinations/${journey.place}` : path },
        { name: journey.title, path },
      ]),
      {
        "@type": "TouristTrip",
        name: journey.title,
        description: journey.summary,
        image: journey.image,
        url: `https://driftmates.com/journeys/${journey.slug}`,
        provider: { "@id": "https://driftmates.com/#organization" },
        ...(journey.days?.length
          ? {
              itinerary: {
                "@type": "ItemList",
                itemListElement: journey.days.map((day, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: `${day.n}: ${day.t}`,
                })),
              },
            }
          : {}),
        ...(Number.isFinite(journey.price)
          ? {
              offers: {
                "@type": "Offer",
                price: String(journey.price),
                priceCurrency: "INR",
                url: `https://driftmates.com/journeys/${journey.slug}`,
              },
            }
          : {}),
      },
    ];
    if (journey.faqs?.length) {
      graph.push({
        "@type": "FAQPage",
        mainEntity: journey.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      });
    }
    return { "@context": "https://schema.org", "@graph": graph };
  }, [journey]);

  if (!journey) {
    return (
      <section>
        <div className="wrap">
          <h1>That route isn’t on the map yet.</h1>
          <Link className="btn" to="/destinations">Back to the states</Link>
        </div>
      </section>
    );
  }

  const seoTitles = {
    "adi-kailash": "Adi Kailash & Om Parvat Bike Expedition | Driftmates",
    "adi-kailash-car": "Adi Kailash & Om Parvat by Car, Darma Valley | Driftmates",
    "leh-ladakh-umling-la": "Leh Ladakh Umling La Bike Expedition | Driftmates",
    "munsiyari-johar": "Munsyari Panchachuli Experience | Driftmates",
  };
  const withRegion = `${journey.title} | ${journey.destination} | Driftmates`;
  const seoTitle = seoTitles[journey.slug] || (withRegion.length > 60 ? `${journey.title} | Driftmates` : withRegion);
  const photos = [journey.image, ...(journey.gallery || [])].filter(Boolean);
  const more = journeys.filter((j) => j.place === journey.place && j.slug !== journey.slug);
  const closingSection = journey.closing ? (
    <section key="closing">
      <div className="wrap">
        <div className="section-head">
          <h2>{journey.closing.split("\n").find((line) => line.trim())}</h2>
        </div>
        <div className="prose closing-copy">
          {journey.closing
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .slice(1)
            .map((line) => (
              isClosingSignOff(line)
                ? <p key={line}><strong>{line}</strong></p>
                : isClosingHeading(line)
                  ? <h3 key={line}>{line}</h3>
                  : <p key={line}>{line}</p>
            ))}
        </div>
      </div>
    </section>
  ) : null;
  const regionSection = journey.region?.length > 0 ? (
    <section key="region" className={journey.region.length === 6 ? "region-fit" : undefined}>
      <div className="wrap">
        <div className={`section-head${journey.regionStyle === "cards" ? " center" : ""}`}>
          <p className="kicker">{journey.regionKicker || "Munsyari"}</p>
          <h2>{journey.regionHeading || "Understanding the region"}</h2>
        </div>
        {journey.regionStyle === "cards" ? (
          <div className={`region-cards${journey.region.length === 6 ? " is-six" : journey.region.length === 4 ? " is-four" : ""}`}>
            {journey.region.map((item) => (
              <article className="region-card" key={item.t}>
                {item.img
                  ? <Photo src={item.img} alt={item.t} sizes="(max-width: 720px) 100vw, 360px" max={800} />
                  : <div className="region-card-fallback" aria-hidden="true" />}
                <div className="region-card-body">
                  <h3>{item.t}</h3>
                  <Lines text={item.d} />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="region-row">
            {journey.region.map((item, index) => (
              <article className="region-notes" key={item.t}>
                <div>
                  <p className="kicker">{String(index + 1).padStart(2, "0")}</p>
                  <h3>{item.t}</h3>
                </div>
                <div className="region-copy">
                  <Lines text={item.d} />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  ) : null;
  const overviewBody = journey.overviewTitle && journey.overview.startsWith(`${journey.overviewTitle}\n`)
    ? journey.overview.slice(journey.overviewTitle.length + 1)
    : journey.overview;

  return (
    <>
      <Seo
        title={seoTitle}
        description={description}
        path={`/journeys/${journey.slug}`}
        image={journey.image}
        jsonLd={jsonLd}
      />
      <header className="page-hero journey-hero">
        <Photo src={journey.image} alt={`${journey.title} in ${journey.destination}`} sizes="100vw" max={2400} priority />
        <div className="shade" />
        <div className="wrap">
          <div className="crumbs">
            {destinations.some((item) => item.slug === journey.place)
              ? <Link to={`/destinations/${journey.place}`}>{journey.destination}</Link>
              : <span>{journey.destination}</span>}
            <span> · {journey.kind}</span>
          </div>
          <h1>{journey.title}</h1>
          {journey.subtitle && <p className="hero-line">{journey.subtitle}</p>}
          <Link className="btn" to={`/plan?journey=${journey.slug}`}>Plan this journey</Link>
        </div>
      </header>

      <nav className="section-nav" aria-label="On this journey">
        <div className="wrap section-nav-inner">
          <a href="#overview">Overview</a>
          {routeFor(journey.slug).length >= 2 && <a href="#short-itinerary">Short itinerary</a>}
          {journey.days?.length > 0 && <a href="#itinerary">Itinerary</a>}
          {policyRows(journey).length > 0 && <a href="#included">Included</a>}
          {journey.faqs?.length > 0 && <a href="#questions">Questions</a>}
          <Link className="btn" to={`/plan?journey=${journey.slug}`}>Request a plan</Link>
        </div>
      </nav>

      <section id="overview">
        <div className="wrap split overview-split">
          <div className="prose">
            <p className="kicker">Overview</p>
            <h2>{journey.overviewTitle || "The shape of this journey"}</h2>
            <Lines text={overviewBody} />
          </div>
          <SeasonBox journey={journey} />
        </div>
      </section>

      <RouteOverview journey={journey} />

      {journey.days?.length > 0 && (
      <section id="itinerary" className="band">
        <div className="wrap">
          <div className="section-head center">
            <p className="kicker">Day by day</p>
            <h2>{journey.itineraryHeading || `${journey.days.length} days on the road`}</h2>
          </div>
          <RouteTrack days={journey.days} />
          <div className="day-list">
            {journey.days.map((day, i) => (
              <article className="day-block" data-day key={`${day.n}-${day.t}`}>
                <div>
                  <p className="kicker">{day.n}</p>
                  <h3>{day.t}</h3>
                  <DayCopy text={day.d} />
                </div>
                {photos.length > 0 && (
                  <div className="day-photo">
                    <Photo src={day.img || photos[i % photos.length]} alt={`${day.t}, ${journey.destination}`} sizes="(max-width: 900px) 100vw, 480px" max={800} />
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
      )}

      {regionSection}

      {journey.bestTime && <BestTime visit={journey.bestTime} />}

      {journey.reading && (
        <section>
          <div className="wrap">
            <div className="section-head">
              <h2>{journey.reading.split("\n")[0]}</h2>
            </div>
            <div className="prose">
              <Lines text={journey.reading.split("\n").slice(1).join("\n")} />
            </div>
          </div>
        </section>
      )}

      <Chapters journey={journey} after="days" />

      {(policyRows(journey).length > 0 || journey.altitude?.length > 0) && (
      <section id="included">
        <div className="wrap">
          {journey.coverPanels
            ? <CoverBoard included={journey.included} excluded={journey.notIncluded} />
            : <PolicyBoard rows={policyRows(journey)} />}
          {journey.altitude?.length > 0 && (
            <div className="altitude policy-box">
              <h2>Altitude</h2>
              <div className="altitude-table">
                {journey.altitude.map((row) => {
                  const match = row.match(/^Day\s+(\d+)\s+(.+?)\s+([\d,]+)\s*m\s+(.+)$/);
                  const day = match ? `Day ${match[1]}` : "";
                  const place = match ? match[2] : row;
                  const height = match ? `${match[3]} m` : "";
                  const change = match ? match[4] : "";
                  return (
                    <p className="altitude-row" key={row}>
                      <b>{day}</b>
                      <span>{place}</span>
                      <span>{height}</span>
                      <span>{change}</span>
                    </p>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
      )}

      <Chapters journey={journey} after="included" />

      {journey.planning?.items?.length > 0 && <Planning plan={journey.planning} />}

      {journey.companions?.length > 0 && <Companions items={journey.companions} layout={journey.companionLayout} />}

      {journey.faqs?.length > 0 && (
        <section id="questions" className="band">
          <div className="wrap narrow">
            <div className="section-head center">
              <p className="kicker">Questions</p>
              <h2>Before you pack</h2>
            </div>
            <div className="faq-rows">
              {journey.faqs.map((faq, i) => (
                <div className={`faq-row${open === i ? " open" : ""}`} key={faq.q}>
                  <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                    {faq.q}
                    <span>{open === i ? "–" : "+"}</span>
                  </button>
                  {open === i && <p>{faq.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="ask">
        <div className="wrap duo">
          <div>
            <p className="kicker">Ask the desk</p>
            <h2 className="serif" style={{ fontWeight: 400, fontSize: 42, marginTop: 0 }}>
              Dates, a private version, or a question about fitness.
            </h2>
          </div>
          <EnquiryForm compact journey={journey.slug} />
        </div>
      </section>

      {closingSection}

      {more.length > 0 && (
        <section className="band">
          <div className="wrap">
            <div className="section-head center">
              <p className="kicker">More in {journey.destination}</p>
              <h2>Other journeys</h2>
            </div>
            <div className="trip-grid">
              {more.map((j) => <TripCard key={j.slug} journey={j} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
