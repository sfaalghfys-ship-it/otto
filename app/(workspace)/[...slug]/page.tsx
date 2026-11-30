import { notFound } from 'next/navigation';
import { Dashboard } from '@/components/dashboard';

const allowed = ['clients','projects','ai','content','campaigns','leads','real-estate','websites','team','reports','finance','settings','portal','saas'];

export function generateStaticParams() {
  return allowed.map((slug) => ({ slug: [slug] }));
}

export default async function WorkspaceRoute({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = `/${slug.join('/')}`;
  if (slug.length !== 1 || !allowed.includes(slug[0])) notFound();
  return <Dashboard initialPath={path} />;
}
