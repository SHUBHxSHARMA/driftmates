const WIDTHS = [480, 800, 1200, 1600];

function photoFile(src) {
  if (!src || typeof src !== "string") return "";
  if (src.startsWith("/photos/")) {
    return src.slice("/photos/".length).split("?")[0].replace(/^w\d+\//, "");
  }
  try {
    const url = new URL(src, "https://driftmates.com");
    if (url.hostname === "driftmates.com" && url.pathname.startsWith("/photos/")) {
      return decodeURIComponent(url.pathname.slice("/photos/".length)).replace(/^w\d+\//, "");
    }
  } catch {
    return "";
  }
  return "";
}

function sized(file, width) {
  return `/photos/w${width}/${file}`;
}

export default function Photo({
  src,
  alt = "",
  sizes = "(max-width: 800px) 100vw, 800px",
  max = 1200,
  priority = false,
  className,
  width,
  height,
  draggable,
  style,
}) {
  const file = photoFile(src);
  const eager = priority ? "eager" : "lazy";
  const shared = {
    className,
    alt,
    width,
    height,
    style,
    draggable,
    loading: eager,
    decoding: "async",
    fetchPriority: priority ? "high" : "auto",
  };

  if (!file) {
    return <img {...shared} src={src} />;
  }

  const offered = WIDTHS.filter((item) => item <= max);
  const set = offered.length ? offered : [WIDTHS[0]];
  return (
    <img
      {...shared}
      src={sized(file, set[set.length - 1])}
      srcSet={set.map((item) => `${sized(file, item)} ${item}w`).join(", ")}
      sizes={sizes}
    />
  );
}
