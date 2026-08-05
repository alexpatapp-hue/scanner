import { ScanApp } from "@/components/ScanApp";
import { Disclaimer } from "@/components/Disclaimer";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
      <header className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">
          European Accessibility Act
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Accessibility pre-audit for EU websites
        </h1>
        <p className="mt-4 text-lg text-zinc-700">
          Scan a page against WCAG 2.1 Level AA and get a plain-English report
          that explains what each issue means, how serious it is in an EAA
          context, and how to fix it — plus a client-ready PDF and a draft
          accessibility statement.
        </p>
      </header>

      <main id="main">
        <ScanApp />

        <section
          aria-labelledby="about-heading"
          className="mt-16 space-y-4 border-t border-zinc-200 pt-10"
        >
          <h2 id="about-heading" className="text-xl font-bold">
            What you get
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            <Feature title="Plain-English findings">
              Every issue is translated out of technical jargon into what it
              means for real users and what to change.
            </Feature>
            <Feature title="Ranked by legal exposure">
              Findings are ordered by how much they matter in an EAA
              enforcement context, not just by a generic impact score.
            </Feature>
            <Feature title="Client-ready PDF">
              Export a formatted report you can hand to a client or keep on
              file.
            </Feature>
            <Feature title="Accessibility statement draft">
              Generate a first-draft statement based on the scan results, ready
              for you to complete.
            </Feature>
          </ul>
        </section>

        <section
          aria-labelledby="scope-heading"
          className="mt-12 space-y-4 border-t border-zinc-200 pt-10"
        >
          <h2 id="scope-heading" className="text-xl font-bold">
            Who this is for
          </h2>
          <p className="text-zinc-700">
            Built for EU web agencies auditing client sites and mid-size
            businesses in scope of the European Accessibility Act. Note that
            businesses with fewer than 10 employees and turnover at or below
            €2m are generally exempt from the EAA&rsquo;s service requirements —
            this tool is aimed at organisations above that threshold.
          </p>
          <p className="text-zinc-700">
            The scanning engine is the open-source{" "}
            <a
              href="https://github.com/dequelabs/axe-core"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-brand underline"
            >
              axe-core
            </a>{" "}
            project. The value we add is the translation layer on top of it.
          </p>
        </section>

        <div className="mt-12">
          <Disclaimer />
        </div>
      </main>

      <footer className="mt-16 border-t border-zinc-200 pt-6 text-sm text-zinc-500">
        <p>
          Automated pre-audit tool. Not affiliated with any enforcement body.
          Does not constitute legal advice.
        </p>
      </footer>
    </div>
  );
}

function Feature({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="rounded-lg border border-zinc-200 bg-white p-4">
      <h3 className="font-semibold text-zinc-900">{title}</h3>
      <p className="mt-1 text-sm text-zinc-700">{children}</p>
    </li>
  );
}
