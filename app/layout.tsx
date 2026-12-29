import type { Metadata } from 'next';
import { brand } from '../lib/catalog';
import './style.css';
export const metadata: Metadata = { title: brand + ' | Prop firm intelligence', description: 'Compare proprietary trading programs and model account rules and payouts.' };
export default function Layout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
