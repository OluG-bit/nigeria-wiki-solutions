// A template remounts on every navigation, so each inside page gets a gentle page turn.
export default function PageTurn({ children }: { children: React.ReactNode }) {
  return <div className="page-turn">{children}</div>;
}
