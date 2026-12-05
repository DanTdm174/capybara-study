import { WORLD, BANNERS, HEROES, GEAR } from '../data/theme.js'
import { bannerFor, buyGift, claimDailyGift, SHOP_PRICE, DAILY_GIFT, HERO_BY_ID, GEAR_BY_ID, RARITY_ORDER } from '../lib/engine.js'
import { Box, Title, HeroSprite, Icon, RarityTag, Scene } from '../components/ui.jsx'
import * as sfx from '../lib/audio.js'

const byRarity = (a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || SHOP_PRICE[a.rarity] - SHOP_PRICE[b.rarity]

/** The Gift Pond: yuzu for exactly the thing you pick. Fixed prices, nothing random. */
export default function Machine({ save, setSave }) {
  const visit = bannerFor(save.daily.date) || BANNERS[0]
  const claimed = !!save.daily.claimed.gift
  const buy = (id) => { sfx.unlockAudio(); sfx.playRarityChime(1); setSave((s) => buyGift(s, id)) }
  const heroes = [...HEROES].sort((a, b) => SHOP_PRICE[a.rarity] - SHOP_PRICE[b.rarity])
  const gear = [...GEAR].sort((a, b) => SHOP_PRICE[a.rarity] - SHOP_PRICE[b.rarity] || byRarity(a, b))
  return (
    <div className="grid gap-4">
      <Box tone="nes-rarity-epic">
        <Title color="#b79cf2">🧺 {WORLD.pullName.toUpperCase()}</Title>
        <Scene slot="scene-pond" alt={WORLD.pullName} className="mt-3" />
        <p className="prose-study mt-2">Yuzu comes only from studying. Trade it for exactly the friend or item you want: fixed prices, nothing random, no real money.</p>
        <div className="pixel mt-3 text-xs text-gold">{WORLD.currency.icon} {save.chips.toLocaleString()} {WORLD.currency.name}</div>
        <button className="btn btn-gold mt-3" disabled={claimed} onClick={() => { sfx.unlockAudio(); sfx.playRarityChime(2); setSave(claimDailyGift) }}>
          {claimed ? '✓ TODAY’S GIFT OPENED' : `🎁 FREE DAILY GIFT: +${DAILY_GIFT} ${WORLD.currency.icon}`}
        </button>
        <p className="term mt-2 text-lg text-white/60">{visit.blurb}</p>
      </Box>

      <Box>
        <Title className="text-[11px]">COMPANIONS</Title>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {heroes.map((h) => (
            <Offer key={h.id} item={h} save={save} owned={!!save.heroes[h.id]} onBuy={() => buy(h.id)} art={<HeroSprite heroId={h.id} scale={3} />} note={h.position} />
          ))}
        </div>
      </Box>

      <Box>
        <Title className="text-[11px]">THINGS FROM THE BASKET</Title>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {gear.map((g) => (
            <Offer key={g.id} item={g} save={save} count={save.gear[g.id] || 0} onBuy={() => buy(g.id)} art={<Icon name={g.slot} rarity={g.rarity} scale={3} />} note={g.flavor} />
          ))}
        </div>
      </Box>

      {save.collectionLog.length > 0 && (
        <Box>
          <Title color="#b9b2a3" className="text-[11px]">RECENT GIFTS</Title>
          <div className="term mt-2 flex flex-wrap gap-x-4 text-lg">
            {save.collectionLog.slice(0, 15).map((r, i) => <span key={i}>{(r.type === 'hero' ? HERO_BY_ID[r.id] : GEAR_BY_ID[r.id])?.name}</span>)}
          </div>
        </Box>
      )}
    </div>
  )
}

function Offer({ item, save, owned = false, count = 0, onBuy, art, note }) {
  const price = SHOP_PRICE[item.rarity]
  return (
    <div className="flex items-center gap-3 bg-ink p-2" style={{ boxShadow: '0 0 0 2px rgba(243,234,215,.3)' }}>
      {art}
      <div className="min-w-0 flex-1">
        <div className="pixel text-[9px] leading-snug">{item.name}{count > 0 && <span className="text-white/50"> ×{count}</span>}</div>
        <div className="mt-1"><RarityTag rarity={item.rarity} /></div>
        <div className="term text-base leading-tight text-white/60">{note}</div>
      </div>
      <button className="btn btn-sm btn-gold" disabled={owned || save.chips < price} onClick={onBuy}>{owned ? 'HERE' : `${price}${WORLD.currency.icon}`}</button>
    </div>
  )
}
