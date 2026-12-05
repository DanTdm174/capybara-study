// The Gift Pond: fixed prices, nothing random, one free gift a day.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newSave, buyGift, claimDailyGift, rollDaily, SHOP_PRICE, DAILY_GIFT, GEAR_BY_ID, HERO_BY_ID } from '../src/lib/engine.js'

const gear = Object.values(GEAR_BY_ID)[0]
const hero = Object.values(HERO_BY_ID).find((h) => !newSave().heroes[h.id])

test('buying gives exactly the chosen thing at its fixed price', () => {
  const s = { ...newSave(), chips: 10000 }
  const a = buyGift(s, gear.id)
  assert.equal(a.gear[gear.id], 1)
  assert.equal(a.chips, 10000 - SHOP_PRICE[gear.rarity])
  const b = buyGift(a, hero.id)
  assert.ok(b.heroes[hero.id])
  assert.equal(buyGift(b, hero.id), b, 'a companion cannot be bought twice')
})

test('no purchase without enough yuzu or for unknown ids', () => {
  const s = { ...newSave(), chips: 1 }
  assert.equal(buyGift(s, gear.id), s)
  assert.equal(buyGift(s, 'nope'), s)
})

test('the free gift pays once a day', () => {
  const day = new Date(2026, 11, 5, 12).getTime()
  const s = rollDaily(newSave(), day)
  const a = claimDailyGift(s)
  assert.equal(a.chips, s.chips + DAILY_GIFT)
  assert.equal(claimDailyGift(a), a)
  const next = rollDaily(a, day + 86400000)
  assert.equal(claimDailyGift(next).chips, a.chips + DAILY_GIFT)
})
