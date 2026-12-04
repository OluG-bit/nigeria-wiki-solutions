import type { ImageInfo } from "@/lib/content";

type Props = { image?: ImageInfo; ratio?: "wide" | "classic" | "tall"; caption?: string };

// A photograph printed on newsprint: grayscale, halftone, credit underneath.
export default function Figure({ image, ratio = "classic", caption }: Props) {
  const alt = image?.alt ?? "";
  return (
    <figure className="newsprint">
      {image?.src ? (
        <div className={`plate ratio-${ratio}`}>
          <img src={image.src} alt={alt} loading="lazy" />
        </div>
      ) : (
        <div className={`plate empty ratio-${ratio}`} role="img" aria-label={alt}>
          <span>Photograph to come</span>
        </div>
      )}
      {(caption || image?.credit) && (
        <figcaption>
          {caption && <>{caption} </>}
          {image?.credit && (
            <span className="credit">
              Photo: <a href={image.credit.url} rel="noopener" target="_blank">{image.credit.name}</a> /{" "}
              <a href={image.credit.sourceUrl} rel="noopener" target="_blank">{image.credit.source}</a>
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
