import { useState, useRef, useEffect } from 'react';
import { LayoutGrid, List, Search, ArrowUpRight } from 'lucide-react';
import { COMPONENT_REGISTRY, COMPONENT_CATEGORIES } from '../registry/components';
import { getCategoryHref, getCategorySeoByName } from '../lib/seo';
import { PreviewCard } from './PreviewCard';
import './SectionSidebar.css';
import './ExplorerPage.css';

interface Props {
  initialCategory?: string;
  onNavigate: (path: string) => void;
  theme?: 'light' | 'dark';
}

export function ExplorerPage({initialCategory,onNavigate,theme}:Props) {
  const [query, search] = useState('');
  const [limit, show] = useState(12);
  const [list, setList] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const category = COMPONENT_CATEGORIES.find(c=>c===initialCategory) || 'All';
  const categoryMeta = category === 'All' ? undefined : getCategorySeoByName(category);
  const matches = COMPONENT_REGISTRY.filter(c=>(category==='All'||c.category===category) &&
    [c.name,c.description,c.category,...c.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(()=>{
    function focus(e:KeyboardEvent) {
      if(e.key==='/' && !(e.target instanceof HTMLElement && e.target.closest('input,textarea,[contenteditable]'))) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener('keydown',focus);
    return ()=>window.removeEventListener('keydown',focus);
  },[]);
  return <div className="library frame section-layout">
    <aside className="section-sidebar">
      <h2>Categories</h2>
      <div>{['All',...COMPONENT_CATEGORIES].map(c=>{
        const count = COMPONENT_REGISTRY.filter(item=>c==='All'||item.category===c).length;
        const href = c==='All' ? '/components' : getCategoryHref(c);
        return count>0 && <a key={c} href={href} aria-current={category===c?'page':undefined}
          onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();onNavigate(href);}}}>
          {c==='All'?'All components':c}<span>{count}</span></a>;
      })}</div>
    </aside>
    <section>
      <h1>{categoryMeta ? categoryMeta.h1 : 'Components'}</h1>
      {categoryMeta && <p style={{margin:'-8px 0 18px',color:'var(--text-secondary)',maxWidth:'64ch',fontSize:'14px'}}>{categoryMeta.description}</p>}
      <div className="tools">
        <label><Search size={17}/><input ref={input} type="search" aria-label="Search components" placeholder="Search by name or tag" value={query}
          onChange={e=>{search(e.target.value);show(12)}}/><kbd>/</kbd></label>
        <button aria-label="Grid view" aria-pressed={!list} onClick={()=>setList(false)}><LayoutGrid size={18}/></button>
        <button aria-label="List view" aria-pressed={list} onClick={()=>setList(true)}><List size={18}/></button>
      </div>
      <p role="status">{matches.length} {matches.length===1?'result':'results'}</p>
      {!matches.length && <button className="modui-secondary-btn" onClick={()=>{search('');onNavigate('/components')}}>Clear filters</button>}
      {list ? matches.map(item=><a className="index-row" key={item.slug} href={'/components/'+item.slug}>
        {item.name}<small>{item.category}</small><ArrowUpRight size={17}/></a>) :
        <div className="samples">{matches.slice(0,limit).map((comp,i)=><PreviewCard priority={i<6} key={comp.slug} comp={comp} theme={theme} onNavigate={onNavigate}/>)}</div>}
      {!list && matches.length>limit && <button className="modui-secondary-btn more" onClick={()=>show(limit+12)}>Show more ({matches.length-limit} left)</button>}
    </section>
  </div>;
}
export default ExplorerPage;
