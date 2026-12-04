import { categories } from '../data/categories.js';

export default function Home() {
  return (
    <div className="cats">
      {categories.map((c, i) => (
        <a key={c.id} href={`#/${c.id}`} className="cat">
          <div className="cat-img">
            {c.cover ? (
              <img
                src={c.cover.thumb}
                width={c.cover.tw}
                height={c.cover.th}
                alt={c.title}
                // İlk iki qapaq dərhal, qalanları lazım olanda yüklənir
                loading={i < 2 ? 'eager' : 'lazy'}
                fetchpriority={i === 0 ? 'high' : undefined}
                decoding="async"
              />
            ) : (
              <span>{c.title}</span>
            )}
          </div>
          <div className="cat-cap">
            <h2>{c.title}</h2>
            <span>{c.images.length} iş</span>
          </div>
        </a>
      ))}
    </div>
  );
}
