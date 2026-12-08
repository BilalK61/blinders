import Link from "next/link";

type Props = {
  title: string;
  /** One line under the title. */
  description?: React.ReactNode;
  /** Link back, shown above the title. */
  back?: { href: string; label: string };
  /** Buttons on the right of the title row. */
  actions?: React.ReactNode;
};

/** Title row of an admin page: title left, actions right. */
export function PageHeader({ title, description, back, actions }: Props) {
  return (
    <div className="a-rise mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-1 inline-block text-sm font-semibold text-a-muted transition-colors hover:text-a-accent"
          >
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-a-ink">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm text-a-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
