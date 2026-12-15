import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const page = readFileSync('dist/index.html', 'utf8')
const assets = readdirSync('dist/assets')
const game = assets.find(name => /^main-[\w-]+\.js$/.test(name))
const loader = /<script type="module"[^>]* src="\.\/assets\/index-[\w-]+\.js"><\/script>/
if (!game || assets.length !== 2 || !loader.test(page) || page.includes('rel="modulepreload"')) {
  throw Error('Expected one entry loader and one self-contained game module')
}
// Keep the large module inert until the same HTML device check allows startup.
const code = readFileSync('dist/assets/' + game, 'utf8').replace(/<\/script/gi, '<\\/script')
const inline = `<script type="application/octet-stream" id="game-data">${code}</script>
    <script>
      const data = document.getElementById('game-data')
      if (document.getElementById('pc-only').hidden) {
        const game = document.createElement('script')
        game.type = 'module'
        game.textContent = data.textContent
        document.body.append(game)
      }
      data.remove()
    </script>`
writeFileSync('play.html', page.replace(loader, '').replace('</body>', () => inline + '\n  </body>'))
