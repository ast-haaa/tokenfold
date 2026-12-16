import { useEffect, useState } from 'react';
import { ArrowUpRight, AudioLines, Menu, X, CheckCheck, Layers3, Fingerprint } from 'lucide-react';
import type { ReactNode } from 'react';
export const money = (n:number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:Math.abs(n)>0&&Math.abs(n)<1?2:0}).format(n);
export const count = (n:number) => new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(n);
export async function request<T>(path:string, body?: unknown): Promise<T> {
  const response=await fetch(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('The service is unavailable. Please try again.');
  const json=await response.json();
  if (!response.ok) throw new Error(json.error || 'Request failed. Please try again.');
  return json;
}
export function useRoute() {
  const [path,setPath]=useState(location.pathname);
  useEffect(()=>{const update=()=>setPath(location.pathname);window.addEventListener('popstate',update);return()=>window.removeEventListener('popstate',update);},[]);
  return path;
}
export function navigate(url:string) {history.pushState(null,'',url);window.dispatchEvent(new PopStateEvent('popstate'));window.scrollTo(0,0);}
export function Link({href,children,className='',...props}:{href:string;children:ReactNode;className?:string;'aria-current'?:'page'}) {
  return <a href={href} className={className} {...props} onClick={e=>{if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();navigate(href);}}}>{children}</a>;
}
export function Header({path}:{path:string}) {
  const [open,setOpen]=useState(false);
  useEffect(()=>setOpen(false),[path]);
  return <header className="top"><div className="wrap head"><Link href="/" className="brand"><img src="/mark.svg" alt="" width="34" height="34"/>TokenFold</Link>
    <span className="brand-div"/><span className="byline">by <b>Meterline</b></span>
    <nav aria-label="Main" className={open?'open':''}>{[['/','Calculator'],['/library','Model library'],['/methodology','Methodology']].map(([url,label])=><Link key={url} href={url} aria-current={path===url?'page':undefined}>{label}</Link>)}</nav>
    <Link href="/example" className="example-link">Example report <ArrowUpRight size={15}/></Link>
    <button className="mobile-menu icon" aria-label="Toggle navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div></header>;
}
export function Hero() {
  return <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="tiny-line"/> LLM COST OPTIMIZER</div>
    <h1>Make every token <em>count.</em></h1><p>Find a more efficient model mix for your workload.<br className="desktop-break"/> Compare real API prices and see what you could save.</p>
    <div className="hero-facts"><span><Layers3/>6 providers</span><i/><span><Fingerprint/>No sign-up needed</span></div></div><img className="hero-art" src="/tokens.webp" alt="" width="670" height="300"/></section>;
}
export function Footer() {return <footer className="wrap foot"><span><AudioLines size={16}/> Meterline</span><p>TokenFold · LLM cost optimizer</p><Link href="/methodology">Calculation methodology <ArrowUpRight size={13}/></Link></footer>;}
export function Notice({children}:{children:ReactNode}) {return <p className="notice" role="status"><CheckCheck size={17}/>{children}</p>;}

