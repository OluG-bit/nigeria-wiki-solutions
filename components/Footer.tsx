import Link from "next/link";
import { site } from "@/site.config";

export default function Footer() {
  return (
    <footer className="site-footer">
      <hr className="rule-double" />
      <div className="cols">
        <nav aria-label="Footer">
          <Link href="/about/">About this paper</Link>
          <Link href="/archive/">Archive</Link>
          <Link href="/search/">Search</Link>
        </nav>
        <p className="imprint" style={{ margin: 0 }}>
          {site.name} is written and laid out in Nigeria. {site.motto} Photographs are credited
          beside each picture. Spotted a wrong figure? Tell the desk and we will correct it.
        </p>
      </div>
    </footer>
  );
}
