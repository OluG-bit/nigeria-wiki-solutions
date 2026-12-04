import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" style={{ textAlign: "center", padding: "4rem 0" }}>
      <span className="stamp">Page missing</span>
      <h1 style={{ fontSize: "3rem" }}>This Page Fell Out of the Paper</h1>
      <p className="deck">It happens on windy days at the bus stop.</p>
      <p><Link href="/">Return to the front page</Link></p>
    </main>
  );
}
