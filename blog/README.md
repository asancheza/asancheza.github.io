# Engineering from the problem outward

A collection of English-language articles about the operational problems behind engineering work: what breaks, why it matters, and how to reason about a better approach.

These are illustrative articles, not reports of real deployments. They contain no internal project details, product pitches, or claims of measured results. Technical walkthroughs use publicly documented capabilities, with explicit limitations and source links. Developer mindset articles focus on concrete working habits without forced product recommendations.

## Articles

| Article | The problem |
| --- | --- |
| [The job crashed. That doesn't mean the GPU is broken.](_articles/the-job-crashed-that-does-not-mean-the-gpu-is-broken.md) | GPUMend compares failures across jobs and nodes before isolating capacity, with simulated evidence and explicit recovery limits. |
| [You tested the commit. Did you deploy the same artifact?](_articles/you-tested-the-commit-did-you-deploy-the-same-artifact.md) | Gitlane connects a pinned revision, promoted image digest, reviewed plan and rollout evidence without confusing them with application health. |
| [Receiving a message is not finishing the work.](_articles/receiving-a-message-is-not-finishing-the-work.md) | Cloud Dojo makes queue visibility, redelivery and acknowledgement inspectable without promising real-provider fidelity. |
| [Your shell ran a command. What did the kernel do?](_articles/your-shell-ran-a-command-what-did-the-kernel-do.md) | Minik provides a bounded native execution path for understanding shell dispatch, executable loading, syscalls and process completion. |
| [Popular in your feed is not evidence of a trend.](_articles/popular-in-your-feed-is-not-evidence-of-a-trend.md) | sre-trends makes technical discovery inspectable without confusing a bounded source sample with global popularity or guaranteed virality. |
| [Your incident summary is convincing. Where is the evidence?](_articles/your-incident-summary-is-convincing-where-is-the-evidence.md) | CloudAI Templates helps scope an agent-assisted investigation and keep observations separate from an unsupported root-cause story. |
| [You deleted the log. Why is the disk still full?](_articles/you-deleted-the-log-why-is-the-disk-still-full.md) | LinuxScope connects unlinked files to live descriptors without mistaking a snapshot for proof of kernel reference identity or reclaimable bytes. |
| [Being a developer in 2027: what's still worth getting good at?](_articles/being-a-developer-in-2027.md) | Reviewing and maintaining AI-assisted changes still requires independent checks and system knowledge. |
| [Your CronJob exists. Did the backup actually work?](_articles/your-cronjob-exists-did-the-backup-actually-work.md) | Schedule configuration doesn't establish execution success or recoverability. |
| [Scan the image you deploy, not the tag you remember.](_articles/scan-the-image-you-deploy-not-the-tag-you-remember.md) | Scan evidence needs an artifact digest, platform, and declared inventory scope. |
| [What should fail your vulnerability check?](_articles/what-should-fail-your-vulnerability-check.md) | Findings, partial coverage, and execution errors need different CI handling. |
| [Does this need an operator, or just a Helm chart?](_articles/does-this-need-an-operator-or-just-a-helm-chart.md) | Lifecycle behavior should justify the cost of a new controller and API. |
| [Your first operator should survive its second reconcile.](_articles/your-first-operator-should-survive-its-second-reconcile.md) | A WebApp design exercise covering idempotency, ownership, drift, and readiness. |
| [Deleting a tenant is part of your operator API.](_articles/deleting-a-tenant-is-part-of-your-operator-api.md) | Tenant offboarding needs explicit ownership, retention, and retry-safe cleanup. |
| [An SBOM is an inventory, not a clean bill of health.](_articles/an-sbom-is-an-inventory-not-a-clean-bill-of-health.md) | Artifact identity and scanner coverage determine what an advisory lookup can establish. |
| [Why two vulnerability scanners disagree.](_articles/why-two-vulnerability-scanners-disagree.md) | Advisory provenance, distro versions, backports, and freshness explain differing results. |
| [Three agent terminals, three versions of the plan.](_articles/your-terminal-remembers-the-directory-not-the-task.md) | Agent terminals need explicit context and artifact handoffs. |
| [Which graph answers the question?](_articles/your-dashboards-have-metrics-your-team-still-has-questions.md) | Monitoring views need a testable workload-specific question. |
| [An empty chart isn't a measurement of zero.](_articles/missing-metrics-are-not-zero-usage.md) | Unknown and stale measurements must not masquerade as zero. |
| [Sharing a dashboard takes more than a screenshot.](_articles/a-dashboard-you-cannot-share-becomes-another-silo.md) | Screenshots do not transfer reproducible query definitions. |
| [Before raising a pod's memory limit.](_articles/a-memory-spike-is-a-symptom-not-a-diagnosis.md) | Capacity changes need more evidence than one memory chart. |
| [The commit changed. Did the message?](_articles/your-commit-message-should-describe-the-diff-not-your-memory.md) | Commit descriptions can drift from the staged changes as the work evolves. |
| [What happens to your logs when Splunk stops accepting them?](_articles/a-successful-http-request-does-not-mean-your-logs-are-safe.md) | Log delivery needs a clear acceptance, acknowledgement, and recovery contract. |
| [Check the cluster before the command.](_articles/the-most-dangerous-kubernetes-command-is-the-one-in-the-wrong-context.md) | Valid commands can still target the wrong cluster or namespace. |
| [Ready pods, slow requests.](_articles/your-cluster-is-healthy-your-users-are-still-waiting.md) | Infrastructure health signals do not explain application failures. |
| [The coordination work doesn't disappear when you add agents.](_articles/more-agents-do-not-automatically-mean-less-work.md) | Parallel execution can create more coordination overhead than it removes. |
| [That unattached disk might still be somebody's recovery plan.](_articles/the-hardest-part-of-cloud-cleanup.md) | Apparently unused resources may still carry operational dependencies. |

## Editorial approach

Start with a concrete failure or source of friction. Explain its consequences before discussing a solution. Then show a practical workflow with a relevant tool, distinguish the public demo from live operation, and state what the tool does not solve. Make tradeoffs explicit and describe how to evaluate an improvement.

Use plain language and specific technical details. Vary the structure to suit the subject; avoid repeated slogans, stock conclusions, and a fixed section template. For tool walkthroughs, keep website and source links in the final paragraph. Do not force tool recommendations into mindset essays or present career advice as an employment guarantee. Keep published URL slugs stable when revising titles.

For projects still in development, distinguish illustrative API designs from released functionality. Cite authoritative references rather than inventing project URLs or installation commands.

Keep examples generic. Do not publish customer information, credentials, internal topology, incident details, or confidential code. Do not invent performance numbers or portray hypothetical scenarios as personal experience.

## Publishing

The site uses React and Vite, with a restrained light/dark visual style inspired by Kube Commander's landing page and Linear. Topic filters run in React; articles are rendered from Markdown.

Every route is prerendered during the build, then hydrated in the browser. Article links work directly on GitHub Pages, including on refresh, and their content and metadata are available without JavaScript.

Live site: <https://alejandrosanchezacosta.com/blog/>

This directory is part of `asancheza/asancheza.github.io`. Vite keeps the `/blog/` base path. The unified build copies this directory's `dist/` into the root artifact's `dist/blog/`. The custom domain is configured by the root `CNAME`; do not add another domain file here or change DNS.

Add new English-language Markdown articles to `_articles/` with `title` and `description` front matter. The home page lists them automatically. Topic assignments live in `src/articles.js`. Keep internal site links under `/blog/`.

Source lives on `main` in this repository. The root GitHub Actions Pages workflow publishes the entire website in one artifact; this directory has no independent deployment script. See the [root README](../README.md) for source revision references and the old project Pages cutover caveat.

## Development

Use Node.js 22.12 or later. From the repository root:

```sh
npm ci
npm run dev --workspace blog
```

Open the development URL at `/blog/`.

```sh
npm run build
npm test
```

Push source changes to the root repository's `main` to publish all sections together. To preview just the blog build, run `npm run preview --workspace blog`.

The blog build creates the index, an HTML page for each article, and a recovery page in `blog/dist/`. The design includes original CSS diagrams, responsive layouts, keyboard focus states, and reduced-motion support. The global header shares the homepage's brand, Home/Blog/Open source/Newsletter (ES) links and theme control through `shared/header.js`, `shared/header.css` and `shared/theme.js`. Theme listeners are attached after hydration and cleaned up on unmount. The footer retains the blog's GitHub source link. The stylesheet requests Inter from Google Fonts for article content, with system fonts as a fallback; the global header uses the same system font as every other section.
