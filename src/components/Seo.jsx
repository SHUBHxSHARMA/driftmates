import { useEffect } from "react";
import { absolute, absoluteAsset, clip } from "../seo";

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function removeMeta(attr, key) {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export default function Seo({
  title,
  description,
  path = "/",
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  jsonLd,
}) {
  const desc = clip(description);
  const url = absolute(path);
  const imageUrl = absoluteAsset(image);
  const alt = imageAlt || title;
  const payload = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    document.title = title;
    upsertMeta("name", "description", desc);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:site_name", "Driftmates");
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:type", "website");
    upsertMeta("name", "twitter:card", imageUrl ? "summary_large_image" : "summary");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", desc);
    if (imageUrl) {
      upsertMeta("property", "og:image", imageUrl);
      upsertMeta("property", "og:image:alt", alt);
      upsertMeta("name", "twitter:image", imageUrl);
      if (imageWidth) upsertMeta("property", "og:image:width", String(imageWidth));
      else removeMeta("property", "og:image:width");
      if (imageHeight) upsertMeta("property", "og:image:height", String(imageHeight));
      else removeMeta("property", "og:image:height");
    } else {
      removeMeta("property", "og:image");
      removeMeta("property", "og:image:alt");
      removeMeta("property", "og:image:width");
      removeMeta("property", "og:image:height");
      removeMeta("name", "twitter:image");
    }
    upsertLink("canonical", url);

    let script = document.getElementById("dm-jsonld");
    if (payload) {
      if (!script) {
        script = document.createElement("script");
        script.id = "dm-jsonld";
        script.type = "application/ld+json";
        document.head.appendChild(script);
      }
      script.textContent = payload;
    } else if (script) {
      script.remove();
    }
  }, [title, desc, url, imageUrl, alt, imageWidth, imageHeight, payload]);

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:site_name" content="Driftmates" />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      {imageUrl ? <meta property="og:image" content={imageUrl} /> : null}
      {imageUrl ? <meta property="og:image:alt" content={alt} /> : null}
      {imageUrl && imageWidth ? <meta property="og:image:width" content={String(imageWidth)} /> : null}
      {imageUrl && imageHeight ? <meta property="og:image:height" content={String(imageHeight)} /> : null}
      <meta name="twitter:card" content={imageUrl ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={desc} />
      {imageUrl ? <meta name="twitter:image" content={imageUrl} /> : null}
      {payload ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: payload }} />
      ) : null}
    </>
  );
}
