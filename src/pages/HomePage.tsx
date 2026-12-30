import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  CircleDot,
  CreditCard,
  Images,
  LayoutTemplate,
  Loader,
  MousePointerClick,
  Rows3,
  SlidersHorizontal,
  Sparkles,
  Type,
} from 'lucide-react';
import { COMPONENT_REGISTRY, COMPONENT_CATEGORIES } from '../registry/components';
import { getCategoryHref } from '../lib/seo';
import { PreviewCard } from './PreviewCard';
import SandboxSection from '../components/home/SandboxSection';
import { MotionStudy } from '../components/home/MotionStudy';
import './HomePage.css';

interface Props { onNavigate:(path:string)=>void; theme?:'light'|'dark' }
const featured = [
  'webgl-optical-caustics-hero',
  'webgl-crystal-facet',
  'infinite-canvas-gallery',
  'interactive-source-citations',
  'terminal-code-diff',
  'perspective-text-ribbon',
].flatMap(slug => COMPONENT_REGISTRY.filter(item => item.slug === slug));
const latest = [...COMPONENT_REGISTRY]
  .sort((a,b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
  .slice(0,6);
const icons = [
  LayoutTemplate,
  Box,
  Images,
  CreditCard,
  Sparkles,
  Type,
  MousePointerClick,
  SlidersHorizontal,
  CircleDot,
  Rows3,
  Loader,
];

export function HomePage({onNavigate,theme}:Props) {
  const [recent, setRecent] = useState(false);
  return <div className="landing">
    <MotionStudy onNavigate={onNavigate} theme={theme}/>

    <section className="frame selection" aria-label="Component showcase">
      <div className="line-title">
        <h2>In the spotlight</h2>
        <div className="selection-tabs">
          <button aria-pressed={!recent} onClick={()=>setRecent(false)}>Featured</button>
          <button aria-pressed={recent} onClick={()=>setRecent(true)}>Latest</button>
        </div>
        <a href="/components">View all {COMPONENT_REGISTRY.length} <ArrowRight size={16}/></a>
      </div>
      <div className="samples">{(recent ? latest : featured).map((comp,i)=>
        <PreviewCard key={comp.slug} comp={comp} theme={theme} priority={i<3} onNavigate={onNavigate}/>)}
      </div>
    </section>

    <section className="frame directory">
      <div>
        <h2>Explore by category</h2>
        <p>From a single button to a full-screen WebGL hero.</p>
      </div>
      <div className="category-index">{COMPONENT_CATEGORIES.map((category,index)=>{
        const count = COMPONENT_REGISTRY.filter(item=>item.category===category).length;
        const Icon = icons[index] ?? Box;
        return count>0 && <a key={category} href={getCategoryHref(category)}>
          <span><Icon size={21}/></span>{category}<small>{String(count).padStart(2,'0')}</small><ArrowUpRight size={20}/></a>;
      })}</div>
    </section>
    <SandboxSection onNavigate={onNavigate}/>
  </div>;
}
export default HomePage;
