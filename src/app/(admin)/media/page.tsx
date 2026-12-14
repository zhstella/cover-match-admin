import Image from "next/image";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";
import { GenerateLink } from "@/components/generate-link";
import { MediaForm } from "@/components/media-form";
import { getMediaData } from "@/lib/admin-data";
import { createMedia, deleteMedia, updateMedia } from "./actions";

function average(scores: { score: number }[]) {
  return scores.length ? (scores.reduce((sum, item) => sum + item.score, 0) / scores.length).toFixed(1) : "—";
}

const date = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York",
});

export default async function MediaPage() {
  const { media, books } = await getMediaData();
  return (
    <>
      <section className="page-heading media-heading">
        <div>
          <p className="eyebrow">Gallery · {media.length} {media.length === 1 ? "cover" : "covers"}</p>
          <h1>AI media</h1>
        </div>
        <GenerateLink />
      </section>
      <details className="panel create-panel import-panel" id="new">
        <summary><strong>Import cover from URL</strong><span className="summary-icon">＋</span></summary>
        <div className="form-inset"><MediaForm books={books} action={createMedia} submitLabel="Import cover" /></div>
      </details>
      {!media.length && <p className="empty-inline">Generate a cover or import an existing image to get started.</p>}
      <section className="media-admin-grid" aria-label="Gallery covers">
        {media.map((item, index) => (
          <article className="media-admin-card" key={item.id} id={`cover-${item.id}`}>
            <div className="media-image-wrap">
              <Image alt={`AI cover for ${item.book_title}`} src={item.image_url} width={720} height={540} loading={index === 0 ? "eager" : "lazy"} unoptimized />
            </div>
            <div className="media-card-body">
              <div className="media-title">
                <h2>{item.book_title}</h2>
                {item.ratings.length > 0 && <span className="rating-chip">★ {average(item.ratings)}</span>}
              </div>
              <div className="media-meta">
                <time dateTime={item.created_at}>{date.format(new Date(item.created_at))}</time>
                <span>{item.ratings.length} {item.ratings.length === 1 ? "rating" : "ratings"}</span>
                <span>{item.comments.length} {item.comments.length === 1 ? "comment" : "comments"}</span>
              </div>
              <details className="edit-details">
                <summary>Edit record</summary>
                <MediaForm books={books} action={updateMedia.bind(null, item.id)} media={item} submitLabel="Save changes" />
                <form action={deleteMedia.bind(null, item.id)} className="delete-form">
                  <ConfirmSubmitButton label="Delete media" message={`Delete this cover for “${item.book_title}” from the gallery? This cannot be undone.`} />
                </form>
              </details>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
