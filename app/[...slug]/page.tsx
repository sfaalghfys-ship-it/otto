import { notFound } from 'next/navigation';
import { Dashboard } from '@/components/dashboard';

const allowed = new Set(['clients','projects','ai','content','campaigns','leads','real-estate','websites','team','reports','finance','settings','portal','saas']);

export default async function WorkspaceRoute({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = `/${slug.join('/')}`;
  if (slug.length !== 1 || !allowed.has(slug[0])) notFound();
  return <Dashboard initialPath={path} />;
}
