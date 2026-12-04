import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "About", description: "Why this paper prints solutions beside every problem." };

export default function AboutPage() {
  return (
    <main id="main">
      <header className="page-title">
        <span className="label">From the Editor&rsquo;s desk</span>
        <h1>Why Solutions?</h1>
        <p>A note on how this paper works</p>
      </header>
      <hr className="rule-double" />

      <div className="letter" style={{ paddingTop: "1.4rem" }}>
        <p className="dropcap-p">
          Open any Nigerian newspaper on any morning and you will learn what went wrong yesterday. Fuel
          queues. Another grid collapse. A school that closed, a road that washed away. All of it is
          true, and all of it matters. But after years of reading only the bad news, many of us stop
          reading at all. We know the problems. We have lived them.
        </p>
        <p>
          {site.name} is a different kind of paper. Every story we print names a problem plainly, and
          then, in the same story, sets out the practical solutions: what has worked in Nigeria or
          elsewhere, what it would cost, and who would have to act.
        </p>

        <h2>Change begins with the reader</h2>
        <p>
          Government matters, and we will keep asking it to do its job. But a great deal of change in
          this country has always come from ordinary people. The Igbo apprenticeship system, the ajo and
          esusu savings groups, the street that pooled money to fix its own transformer. None of that
          waited for Abuja. So every story ends with a short list called <b>What you can do</b>: things a
          reader can try this week, on their own street.
        </p>

        <h2>How a story is laid out</h2>
        <p>
          Each section of the paper, such as <Link href="/power/">Power</Link> or{" "}
          <Link href="/education/">Education</Link>, holds a handful of problem topics. Each topic page
          has four parts: the problem explained, the numbered solutions, what you can do, and our
          sources.
        </p>

        <h2>On figures</h2>
        <p>
          Nigerian statistics are often old, disputed or both. We check every number against its
          original source and list our sources at the foot of each story. When a better figure comes
          out, we update the story. If you can correct us, please do. We would rather be right than
          proud.
        </p>

        <h2>Photographs</h2>
        <p>
          Our pictures come from free photo libraries such as Unsplash and Pexels. Each photographer is
          named under their picture. We choose Nigerian and African scenes wherever we can find them.
        </p>

        <p className="signoff">The Editorial Desk, {site.homeCity}</p>
      </div>
    </main>
  );
}
