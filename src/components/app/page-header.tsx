export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: React.ReactNode; actions?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="flex flex-col gap-4 border-b border-line-2 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-2">{eyebrow}</p>}
        <h1 className="text-[26px] font-semibold tracking-[-0.03em]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[14.5px] text-slate">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ Icon, title, description, action }: { Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[var(--radius-xl)] border border-dashed border-[#d9dce1] bg-mist-2 px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-xl border border-line bg-white shadow-soft">
        <Icon className="size-5" strokeWidth={1.6} />
      </span>
      <h2 className="mt-5 text-[17px] font-semibold tracking-[-0.015em]">{title}</h2>
      <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-slate">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
