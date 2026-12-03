import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const origin = 'https://jundrol.com.br';
const dir = 'dist/noticias';
fs.mkdirSync(dir,{recursive:true});
const home = fs.readFileSync('dist/index.html','utf8');
const header = home.match(/<header\b[\s\S]*?<\/header>/i)?.[0] || '<header><a href="/">Jund-Rol</a></header>';
const footer = home.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || '';
const styles = (home.match(/<link\b[^>]*rel="stylesheet"[^>]*>/gi)||[]).join('');
const scripts = (home.match(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/gi)||[]).join('');
const esc = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const posts = fs.readdirSync('content/noticias').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join('content/noticias',f)))).sort((a,b)=>b.date.localeCompare(a.date));
const url = p => '/noticias/'+p.slug+'/';
const photo = p => '/noticias/'+p.slug+'.webp';
const date = p => new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'UTC'}).format(new Date(p.date+'T12:00:00Z'));
const css = '.news{max-width:960px;margin:auto;padding:clamp(24px,5vw,72px) 20px;color:#182640}.news h1{font-size:clamp(2rem,5vw,3.7rem);line-height:1.08;margin:24px 0}.news h2{margin:32px 0 12px;line-height:1.2}.news p{font-size:1.08rem;line-height:1.65;max-width:70ch}.news img{display:block;width:100%;height:auto;border-radius:12px}.news figure{margin:28px 0}.news figcaption,.news small{color:#526078}.news a{color:#163c87;text-decoration:underline}.news .story{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:24px;margin:32px 0}.news .story h2{margin:8px 0}@media(max-width:650px){.news .story{grid-template-columns:1fr;gap:12px}}';
function page(route,title,description,body,extra=''){
 const folder=path.join('dist',route);fs.mkdirSync(folder,{recursive:true});
 fs.writeFileSync(path.join(folder,'index.html'),'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+origin+route+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+origin+route+'">'+extra+styles+'<style>'+css+'</style></head><body>'+header+'<main class="news" id="conteudo">'+body+'</main>'+footer+scripts+'</body></html>');
}
const seen=new Set();
for(const p of posts){
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)||seen.has(p.slug)||!p.alt||!p.author||p.seoTitle.length>60||p.description.length>155)throw Error('Revise os campos de '+p.slug);
 seen.add(p.slug);
 await sharp(p.image).rotate().resize(1200,630,{fit:'cover'}).webp({quality:82}).toFile('dist'+photo(p));
 const schema={'@context':'https://schema.org','@type':'NewsArticle',headline:p.title,description:p.description,datePublished:p.date,author:{'@type':'Organization',name:p.author},image:[origin+photo(p)],articleSection:p.category,keywords:p.tags,mainEntityOfPage:origin+url(p)};
 const related=posts.filter(q=>q!==p).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,3);
 const links=related.map(q=>'<li><a href="'+url(q)+'">'+esc(q.title)+'</a></li>').join('')||'<li><a href="/conteudo/">Guias técnicos sobre rolamentos e manutenção</a></li>';
 page(url(p),p.seoTitle,p.description,'<a href="/noticias/">Notícias</a><article><h1>'+esc(p.title)+'</h1><small>'+esc(p.category)+' · <time datetime="'+esc(p.date)+'">'+date(p)+'</time> · '+esc(p.author)+'</small><p>'+esc(p.intro)+'</p><figure><img width="1200" height="630" src="'+photo(p)+'" alt="'+esc(p.alt)+'"><figcaption>'+esc(p.caption||'')+'</figcaption></figure>'+p.sections.map(s=>'<h2>'+esc(s.heading)+'</h2><p>'+esc(s.text)+'</p>').join('')+'<p><a href="'+esc(new URL(p.source).href)+'">Consultar a fonte original</a></p><small>'+p.tags.map(esc).join(' · ')+'</small></article><aside><h2>Leituras relacionadas</h2><ul>'+links+'</ul></aside>','<meta property="og:type" content="article"><meta property="og:image" content="'+origin+photo(p)+'"><meta property="og:image:alt" content="'+esc(p.alt)+'"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>');
}
page('/noticias/','Notícias do setor industrial | Jund-Rol','Acompanhe notícias de rolamentos, fiscalização e mercado industrial selecionadas pela Jund-Rol.','<a href="/">Jund-Rol</a><h1>Notícias</h1>'+posts.map(p=>'<article class="story"><a href="'+url(p)+'"><img loading="lazy" width="1200" height="630" src="'+photo(p)+'" alt="'+esc(p.alt)+'"></a><div><small>'+esc(p.category)+' · '+date(p)+'</small><h2><a href="'+url(p)+'">'+esc(p.title)+'</a></h2><p>'+esc(p.description)+'</p></div></article>').join(''));
const map='dist/sitemap.xml';
fs.writeFileSync(map,fs.readFileSync(map,'utf8').replaceAll('https://jundrol-rolamentos.vercel.app',origin).replace('</urlset>',['/noticias/',...posts.map(url)].map(r=>'<url><loc>'+origin+r+'</loc></url>').join('\n')+'</urlset>'));
fs.writeFileSync('dist/robots.txt',fs.readFileSync('dist/robots.txt','utf8').replaceAll('https://jundrol-rolamentos.vercel.app',origin));
fs.writeFileSync('dist/index.html',home.replace(/(<a\b[^>]*href="\/conteudo\/"[^>]*>)/,'<a href="/noticias/">Notícias</a>$1'));
