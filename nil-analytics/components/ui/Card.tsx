interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export default function Card({ children, className = "", title }: CardProps) {
  return (
    <div className={`rounded-xl border border-nil-grid bg-nil-card p-4 ${className}`}>
      {title && <h3 className="mb-3 text-sm font-medium text-nil-muted">{title}</h3>}
      {children}
    </div>
  );
}
