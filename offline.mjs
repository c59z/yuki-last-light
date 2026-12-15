import {readFileSync,writeFileSync} from 'node:fs'
const page=readFileSync('dist/index.html','utf8')
const inline=page.replace(/<script type="module" crossorigin src="\.\/(.*?)"><\/script>/,(_,file)=>{
  const code=readFileSync('dist/'+file,'utf8').replace(/<\/script/gi,'<\\/script')
  return '<script type="module">'+code+'</script>'
})
if(inline===page)throw Error('Bundle missing')
writeFileSync('play.html',inline)
