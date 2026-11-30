import React from "react";

export function PageFrame({ eyebrow, title, subtitle, action, children }: {
  eyebrow: string; title: string; subtitle: string; action?: string; children: React.ReactNode;
}) {
  return (
    <main className="otto-demo-page" dir="rtl">
      <header className="otto-demo-head">
        <div>
          <div className="otto-demo-eyebrow">{eyebrow}</div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {action ? <button className="otto-demo-button">{action}</button> : null}
      </header>
      {children}
    </main>
  );
}

export function Metrics({ items }: { items: { label: string; value: string; note?: string }[] }) {
  return <section className="otto-demo-metrics">
    {items.map((item) => <article className="otto-demo-metric" key={item.label}>
      <span>{item.label}</span><strong>{item.value}</strong>{item.note ? <small>{item.note}</small> : null}
    </article>)}
  </section>;
}

export function Panel({ title, hint, children, className = "" }: {
  title: string; hint?: string; children: React.ReactNode; className?: string;
}) {
  return <section className={`otto-demo-panel ${className}`}>
    <div className="otto-demo-panel-head"><div><h2>{title}</h2>{hint ? <p>{hint}</p> : null}</div></div>
    {children}
  </section>;
}

export function Status({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "purple" }) {
  return <span className={`otto-demo-status ${tone}`}>{children}</span>;
}

export function SearchBox({ placeholder = "ابحث في السجلات..." }: { placeholder?: string }) {
  return <div className="otto-demo-search"><span>⌕</span><input placeholder={placeholder} /></div>;
}

export function DataTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return <div className="otto-demo-table-wrap"><table className="otto-demo-table">
    <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
  </table></div>;
}
