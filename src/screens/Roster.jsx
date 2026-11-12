import { useState } from 'react'
import { HEROES, GEAR, WORLD } from '../data/theme.js'
import { heroStats, power, equip, unequip, scrap, xpToNext, GEAR_BY_ID, GEAR_SCRAP, MAX_STARS } from '../lib/engine.js'
import { Box, Title, HeroSprite, Icon, RarityTag, Bar } from '../components/ui.jsx'
import { RARITY_COLOR } from '../components/ui-kit.js'
import * as sfx from '../lib/audio.js'

const SLOTS = ['helmet', 'gloves', 'cleats', 'charm']
const STAT_LABEL = { atk: 'ATK', def: 'DEF', hp: 'HP', crit: 'CRIT%' }

export default function Roster({ save, setSave }) {
  const [sel, setSel] = useState(save.activeHero)
  const def = HEROES.find((h) => h.id === sel)
  const h = save.heroes[sel]
  const st = h && heroStats(save, sel)

  return (
    <div className="grid gap-4">
      <Box>
        <Title>🦅 ROSTER: {Object.keys(save.heroes).length}/{HEROES.length} HEROES</Title>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {HEROES.map((x) => {
            const owned = save.heroes[x.id]
            return (
              <button key={x.id} onClick={() => { setSel(x.id); sfx.playClick() }} className={`nes flex flex-col items-center p-1 ${sel === x.id ? `nes-rarity-${x.rarity}` : ''}`} title={x.name}>
                <div style={{ filter: owned ? 'none' : 'brightness(0) opacity(.5)' }}><HeroSprite heroId={x.id} scale={3} /></div>
                <div className="term text-sm leading-none" style={{ color: RARITY_COLOR[x.rarity] }}>{owned ? `LV${owned.level}` : '???'}</div>
              </button>
            )
          })}
        </div>
      </Box>

      {def && (
        <Box tone={`nes-rarity-${def.rarity}`}>
          <div className="flex flex-wrap items-start gap-4">
            <div style={{ filter: h ? 'none' : 'brightness(0) opacity(.5)' }}><HeroSprite heroId={def.id} scale={7} className="bob" /></div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><RarityTag rarity={def.rarity} /><span className="pixel text-[9px] text-white/60">{def.position} · {def.role.toUpperCase()} · AT HOME: {def.element === 'any' ? 'EVERYWHERE' : `${def.element.toUpperCase()} SIDE`}</span></div>
              <Title className="mt-2" color="#f3ead7">{def.name} {h && <span className="text-gold">{'★'.repeat(h.stars)}{'☆'.repeat(MAX_STARS - h.stars)}</span>}</Title>
              <p className="prose-study mt-1">{def.bio}</p>
              {h ? (
                <>
                  <Bar value={h.xp} max={xpToNext(h.level)} color="#4cc9c0" label={`LV ${h.level} XP`} className="mt-2" />
                  <div className="term mt-2 grid grid-cols-2 text-xl sm:grid-cols-5">
                    <span>ATK <b className="text-gold">{st.atk}</b></span><span>DEF <b className="text-gold">{st.def}</b></span><span>HP <b className="text-gold">{st.hp}</b></span><span>CRIT <b className="text-gold">{Math.round(st.crit * 100)}%</b></span><span>PWR <b className="text-gold">{power(save, sel)}</b></span>
                  </div>
                  <button className="btn btn-gold mt-2" disabled={save.activeHero === sel} onClick={() => setSave((s) => ({ ...s, activeHero: sel }))}>{save.activeHero === sel ? '✔ STARTING' : 'MAKE STARTER'}</button>
                </>
              ) : <p className="term mt-2 text-xl text-white/50">Not signed yet. Pull at the Reel (featured banners boost one hero).</p>}
            </div>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {def.moves.map((m) => (
              <div key={m.id} className="bg-ink p-2" style={{ boxShadow: '0 0 0 2px rgba(243,234,215,.4)' }}>
                <div className="pixel text-[9px]">{m.name} <span className="text-spring">{'◆'.repeat(m.cost) || 'FREE'}</span></div>
                <div className="term text-lg leading-tight text-white/70">{m.kind.toUpperCase()}: {m.desc}</div>
              </div>
            ))}
          </div>
          {h && (
            <div className="mt-4">
              <div className="pixel text-[9px] text-white/60">EQUIPMENT</div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SLOTS.map((slot) => {
                  const g = h.equip[slot] && GEAR_BY_ID[h.equip[slot]]
                  return (
                    <div key={slot} className="bg-ink p-2 text-center" style={{ boxShadow: `0 0 0 2px ${g ? RARITY_COLOR[g.rarity] : 'rgba(243,234,215,.3)'}` }}>
                      <Icon name={slot} rarity={g?.rarity || 'common'} scale={3} />
                      <div className="pixel mt-1 text-[8px]">{g ? g.name : `no ${slot}`}</div>
                      {g && <div className="term text-base text-gold">+{g.value} {STAT_LABEL[g.stat]}</div>}
                      {g && <button className="btn btn-sm btn-dark mt-1" onClick={() => setSave((s) => unequip(s, sel, slot))}>REMOVE</button>}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </Box>
      )}

      <Box>
        <Title color="#b9b2a3">🎒 GEAR LOCKER</Title>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {GEAR.filter((g) => save.gear[g.id]).sort((a, b) => ['mythic', 'epic', 'rare', 'common'].indexOf(a.rarity) - ['mythic', 'epic', 'rare', 'common'].indexOf(b.rarity)).map((g) => {
            const worn = Object.values(save.heroes).filter((x) => x.equip[g.slot] === g.id).length
            const have = save.gear[g.id]
            return (
              <div key={g.id} className="flex items-center gap-2 bg-ink p-2" style={{ boxShadow: `0 0 0 2px ${RARITY_COLOR[g.rarity]}` }}>
                <Icon name={g.slot} rarity={g.rarity} scale={3} />
                <div className="min-w-0 flex-1">
                  <div className="pixel text-[9px]">{g.name} <span className="text-white/50">×{have}</span></div>
                  <div className="term text-base leading-tight text-white/60">+{g.value} {STAT_LABEL[g.stat]} · {g.flavor}</div>
                </div>
                <button className="btn btn-sm" disabled={!h || h.equip[g.slot] === g.id || worn >= have} onClick={() => { sfx.playClick(); setSave((s) => equip(s, sel, g.id)) }}>EQUIP</button>
                <button className="btn btn-sm btn-dark" disabled={have - worn < 1} title={`Scrap for ${GEAR_SCRAP[g.rarity]} chips`} onClick={() => setSave((s) => scrap(s, g.id))}>+{GEAR_SCRAP[g.rarity]}{WORLD.currency.icon}</button>
              </div>
            )
          })}
          {!Object.values(save.gear).some(Boolean) && <p className="term text-xl text-white/50">Empty. Gear drops from the Reel and from bosses.</p>}
        </div>
      </Box>
    </div>
  )
}
