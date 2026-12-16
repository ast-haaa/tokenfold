import express from 'express';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDatabase } from './db.ts';
import { api,findReport } from './api.ts';
if (existsSync('.env')) process.loadEnvFile('.env');
const production=process.argv.includes('--production') || process.env.NODE_ENV==='production';
const port=Number(process.env.PORT || 3000);
const origin=new URL(process.env.PUBLIC_ORIGIN || process.env.RENDER_EXTERNAL_URL || ('http://localhost:'+port)).origin;
if (production && !process.env.DATABASE_URL && !process.env.DATA_DIR) throw new Error('Production requires DATABASE_URL or DATA_DIR on a persistent volume.');
const db=await openDatabase();
const app=express();
app.disable('x-powered-by');
app.set('trust proxy',Number(process.env.TRUST_PROXY_HOPS || 0));
app.use((_req,res,next)=>{res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY'});next();});
app.get('/health',(_req,res)=>res.json({ok:true}));
app.use('/api',api(db,origin));
const root=resolve(production?'dist':'.');
const vite=production ? null : await (await import('vite')).createServer({server:{middlewareMode:true},appType:'custom'});
if (production) app.use(express.static(root,{index:false}));
else if (vite) app.use(vite.middlewares);
app.get(['/', '/r/:id','/library','/methodology','/example'],async(req,res)=>{
  let html=await readFile(resolve(root,'index.html'),'utf8');
  if (req.params.id) {
    const report=await findReport(db,req.params.id);
    if (!report) res.status(404);
    else {
      const url=origin+'/r/'+req.params.id;
      const img=origin+'/api/cards/'+req.params.id+'.png';
      const amount=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(Math.abs(report.annual));
      const title=amount+' in potential annual '+(report.annual>=0?'savings':'additional spend')+' | TokenFold';
      const description='Explore the workload, model comparisons and pricing behind this estimate.';
      html=html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace('<!--report-meta-->',[`<link rel="canonical" href="${url}">`,
        ...Object.entries({'og:type':'website','og:title':title,'og:description':description,'og:url':url,'og:image':img,'og:image:width':'1200','og:image:height':'630','og:image:alt':title}).map(([key,val])=>`<meta property="${key}" content="${val}">`),
        ...Object.entries({'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':img}).map(([key,val])=>`<meta name="${key}" content="${val}">`)].join('\n'));
    }
  }
  if (vite) html=await vite.transformIndexHtml(req.originalUrl,html);
  res.type('html').send(html);
});
app.listen(port,'0.0.0.0',()=>console.log('TokenFold listening on port '+port));

