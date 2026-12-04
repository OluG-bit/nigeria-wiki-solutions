import Folio from "@/components/Folio";

export default function InnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Folio />
      {children}
    </>
  );
}
