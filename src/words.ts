function bag(source: string) {
  const all = source.split(' ')
  let pile: string[] = []
  const recent: string[] = []
  return () => {
    if (!pile.length) {
      pile = all.slice()
      for (let i = pile.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[pile[i], pile[j]] = [pile[j], pile[i]]
      }
    }
    const index = pile.findIndex((word) => !recent.includes(word))
    const word = pile.splice(index, 1)[0]
    recent.push(word)
    if (recent.length > 10) recent.shift()
    return word
  }
}
export const normal = bag(
  'rain mist apple storm gate fern wind cloud shade echo drift moss dusk arch light sign tide glass field stone coast fire ember ridge rune dawn trail clock ink slate lake frost dust bloom ash vine brick step iron rose dove crow earth song grain night river frostbite sky pool flame track drop reed bridge star water road leaf glow path salt hill wolf smoke tree rust pine blue ship wave sand snow roadbed lock crane steel rustle shell wake flag cave lamp moon',
)
export const elite = bag(
  'sentinel guardian eclipse circuit shelter pilgrim cathedral horizon lantern thunder cascade monument twilight outpost fortress chamber station midnight monolith skyline tempest phantom passage beacon crystal railway orchard compass current archive journey thunderbolt lattice harbour fragment terrace meadow glacier furnace harvest district corridor citadel shadow waterfall rainfall',
)
export const chief = bag(
  'afterglow frequency crossroads reflection electricity daybreak lighthouse constellation transmission equilibrium atmosphere sanctuary avalanche silhouette resonance labyrinth illumination evergreen observatory momentum interference resistance remembrance navigation foundation restoration expedition discovery destination wilderness underground machinery chandelier silverlight nightfall moonlight thunderstorm transformation',
)
