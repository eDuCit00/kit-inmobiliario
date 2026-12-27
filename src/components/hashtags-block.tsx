import { Hash } from "lucide-react";
import { CopyButton } from "./ui";

export function HashtagsBlock({ hashtags }: { hashtags: string[] | undefined }) {
  return (
    <section aria-label="Hashtags virales" className="mt-5 rounded-2xl border border-sand bg-paper p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Hash className="h-4 w-4 text-emerald" aria-hidden="true" />
          Hashtags virales de la zona
        </h3>
        {hashtags && <CopyButton text={hashtags.join(" ")} label="Copiar hashtags" copiedLabel="¡Hashtags copiados!" />}
      </div>
      {hashtags ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {hashtags.map((tag) => (
            <li
              key={tag}
              className="max-w-full rounded-full bg-emerald-soft px-3 py-1 text-xs font-semibold break-all text-emerald"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-stone">Regenera los textos para obtener tus hashtags.</p>
      )}
    </section>
  );
}
