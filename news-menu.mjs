import fs from 'node:fs';
import path from 'node:path';
function update(folder) {
  for (const item of fs.readdirSync(folder,{withFileTypes:true})) {
    const file=path.join(folder,item.name);
    if(item.isDirectory()){update(file);continue;}
    if(!file.endsWith('.html')) continue;
    const html=fs.readFileSync(file,'utf8');
    const updated=html.replace(/<header\b[\s\S]*?<\/header>/, header=>header.replace(/<a\b([^>]*href="\/contato\/"[^>]*)>Contato<\/a>/g, link=>'<a href="/noticias/"'+(file.startsWith(path.join('dist','noticias')+path.sep)?' aria-current="page"':'')+'>Notícias</a>'+link));
    if(updated!==html) fs.writeFileSync(file,updated);
  }
}
update('dist');
if(!fs.readFileSync('dist/index.html','utf8').match(/<header\b[\s\S]*?<\/header>/)[0].includes('href="/noticias/"')) throw Error('Missing news navigation');
