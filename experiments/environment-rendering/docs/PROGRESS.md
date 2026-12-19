# Environmental rendering sandbox — checkpoint A
Baseline: 1e473230be8bdca1e02f2957c2b8ffcf23ad6a76 (main).
Scope restricted to experiments/environment-rendering; no production imports, persistence or workflow edits.
Pages workflow gates deploy on main and excludes this directory from site assembly. PR can build a nonpublic staged artifact; it cannot deploy.
Assets copied unmodified from supplied ZIPs; original archives retain masters. Anchor x measured from median lower 12 opaque trunk pixels (provisional); y from visible alpha bottom. Terrain manifest source had legacy 24px logical dimensions; this sandbox follows 48px tiles and user-requested world repeats. Paving source 384px, displayed at 288px. No artistic modification.
