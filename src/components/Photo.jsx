const LOCAL_WIDTHS = [320, 480, 800, 1200, 1600, 2400];

const FOCUS = {
  "/about/hero.webp": "center 58%",
  "/plan/hero.webp": "center 62%",
  "/journeys/adi-kailash/hero.webp": "center 48%",
  "/journeys/bhutan/hero.webp": "center 38%",
  "/journeys/bhutan-bike/hero.webp": "center 78%",
  "/journeys/munsiyari-johar/hero.webp": "center 46%",
  "/journeys/summer-spiti/hero.webp": "center 86%",
  "/journeys/states/uttarakhand.webp": "center 26%",
};
const PHOTO_WIDTHS = [480, 800, 1200, 1600];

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

function localFile(src) {
  if (!src || typeof src !== "string" || src.startsWith("/photos/") || src.startsWith("/r/")) return "";
  const file = src.split("?")[0];
  if (!file.startsWith("/") || file.startsWith("//")) return "";
  return /\.(jpe?g|png|webp)$/i.test(file) ? file : "";
}

function localVariant(file, width) {
  return `/r/w${width}${file.replace(/\.(jpe?g|png|webp)$/i, ".webp")}`;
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
  const version = "?v=7";
  const local = localFile(src);
  const file = local ? "" : photoFile(src);
  const eager = priority ? "eager" : "lazy";
  const focus = FOCUS[local] || FOCUS[String(src || "").split("?")[0]];
  const shared = {
    className,
    alt,
    width,
    height,
    style: focus && !style?.objectPosition ? { ...style, objectPosition: focus } : style,
    draggable,
    loading: eager,
    decoding: "async",
    fetchPriority: priority ? "high" : "auto",
  };

  if (local || file) {
    const widths = local ? LOCAL_WIDTHS : PHOTO_WIDTHS;
    const offered = widths.filter((item) => item <= max);
    const set = offered.length ? offered : [widths[0]];
    const srcSet = set
      .map((item) => `${local ? localVariant(local, item) : sized(file, item)}${version} ${item}w`)
      .join(", ");
    const href = `${local ? localVariant(local, set[set.length - 1]) : sized(file, set[set.length - 1])}${version}`;
    return (
      <>
        {priority && (
          <link
            rel="preload"
            as="image"
            href={href}
            imageSrcSet={srcSet}
            imageSizes={sizes}
            fetchPriority="high"
          />
        )}
        <img
          {...shared}
          src={href}
          srcSet={srcSet}
          sizes={sizes}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.srcset = "";
            event.currentTarget.src = src;
          }}
        />
      </>
    );
  }

  return <img {...shared} src={src} />;
}
