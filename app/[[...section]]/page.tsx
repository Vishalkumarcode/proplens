import { Workspace } from '../../components/workspace';
import { notFound } from 'next/navigation';
import { betaSections, publicBeta, sections } from '../../lib/navigation';
export default async function Page({params}: {params: Promise<{section?: string[]}>}) {
  const {section=[]} = await params;
  if (publicBeta && !betaSections.includes(section[0]??'home')) notFound();
  if (section.length > 1 || (section.length && !sections.some(item => item.id === section[0]))) notFound();
  return <Workspace key={section[0] ?? 'home'} section={section[0] ?? 'home'}/>;
}

export function generateStaticParams(){
  return (publicBeta?betaSections:sections.map(item=>item.id)).map(id=>({section:id==='home'?[]:[id]}));
}
