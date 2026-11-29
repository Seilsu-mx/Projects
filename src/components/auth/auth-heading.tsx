export function AuthHeading({ title, description }: { title: string; description?: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-[28px] font-semibold tracking-[-0.035em]">{title}</h1>
      {description && <p className="mt-2 text-[15px] text-slate">{description}</p>}
    </div>
  );
}
