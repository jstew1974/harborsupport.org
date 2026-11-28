import { ROADMAP_PHASES } from '../data/harborContent';

export function EcosystemRoadmapSection() {
  return (
    <section
      id="roadmap"
      aria-labelledby="ecosystem-roadmap-heading"
      className="scroll-mt-16 py-20 sm:py-24 border-t border-[#D3E0D7] bg-[#F3F7F4]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="max-w-[66ch]">
          <p className="text-xs font-medium tracking-wide text-[#496556] mb-3">
            Ecosystem Roadmap
          </p>
          <h2
            id="ecosystem-roadmap-heading"
            className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.02em] leading-[1.15] text-[#11222C] text-balance"
          >
            Built in three grounded phases—from personal daily care to shared
            community infrastructure.
          </h2>
          <p className="mt-4 text-base leading-[1.65] text-[#425866]">
            Each milestone expands who Harbor can reach without sacrificing
            privacy, offline reliability, or calm design.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {ROADMAP_PHASES.map((item) => {
            const isLive = item.status === 'Live Demo';
            const isComingSoon = item.status === 'Coming Soon';

            return (
              <li key={item.id} className="flex">
                <article
                  className={`w-full rounded-xl border bg-white p-6 sm:p-8 flex flex-col justify-between gap-6 ${
                    isLive ? 'border-[#8FB09B]' : 'border-[#D3E0D7]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-4">
                      <span className="font-mono tabular-nums font-medium text-[#2F5D46]">
                        {item.phaseLabel}
                      </span>
                      <span className="text-[#8FA598]" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={
                          isLive
                            ? 'font-semibold text-[#2F5D46]'
                            : isComingSoon
                              ? 'font-medium text-[#496556]'
                              : 'font-medium text-[#5A6F64]'
                        }
                      >
                        {item.status}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-[22px] font-normal tracking-[-0.015em] leading-[1.25] text-[#11222C]">
                      {item.phaseLabel}: {item.title}
                    </h3>

                    <p className="mt-3 text-sm sm:text-[15px] leading-[1.65] text-[#425866]">
                      {item.summary}
                    </p>
                  </div>

                  <p className="pt-4 border-t border-[#E5EFE8] text-xs leading-relaxed text-[#496556]">
                    <span className="font-medium text-[#2F5D46]">Focus:</span>{' '}
                    {item.scope}
                  </p>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
