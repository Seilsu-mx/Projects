export function SampleBanner({ dark }: { dark?: boolean }) {
  return (
    <div className={dark ? "border-b border-amber-500/20 bg-amber-400/10 px-4 py-1.5 text-center text-[12px] text-amber-900" : "border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-[12px] text-amber-900"}>
      <span className="font-medium">Development preview.</span> Screens show clearly labeled sample data. Integrations are mocked.
    </div>
  );
}
