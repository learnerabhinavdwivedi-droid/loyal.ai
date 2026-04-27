import type { Metadata } from 'next';
import { DocsLayout } from '@/components/docs/DocsLayout';

export const metadata: Metadata = {
  title: 'Documentation | Loyal.ai',
  description: 'Complete developer documentation for Loyal.ai — the open-source, edge-native loyalty platform.',
};

export default function DocsPage() {
  return <DocsLayout />;
}
