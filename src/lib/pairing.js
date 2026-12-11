export function randomInt(max) {
  if (!Number.isInteger(max) || max <= 0) throw new RangeError('max must be a positive integer')
  const range = 2 ** 32
  const limit = range - (range % max)
  const buf = new Uint32Array(1)
  let x
  do {
    globalThis.crypto.getRandomValues(buf)
    x = buf[0]
  } while (x >= limit)
  return x % max
}

export function shuffle(items) {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function membersOf(families, group) {
  return families.flatMap((f, familyIndex) =>
    (f[group] ?? []).map((name) => ({ name, family: familyIndex }))
  )
}

export function assertFeasible(members, group) {
  const counts = new Map()
  for (const m of members) counts.set(m.family, (counts.get(m.family) ?? 0) + 1)
  for (const [, count] of counts) {
    if (count * 2 > members.length) {
      throw new Error(
        `${group}: one family has ${count} of ${members.length} people, so no valid draw is possible.`
      )
    }
  }
  const names = members.map((m) => m.name)
  const dup = names.find((n, i) => names.indexOf(n) !== i)
  if (dup) throw new Error(`${group}: duplicate name "${dup}".`)
}

export function drawGroup(members, { avoidMutual = false, maxAttempts = 100000 } = {}) {
  if (members.length < 2) return []
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const receivers = shuffle(members)
    const ok = members.every((giver, i) => giver.family !== receivers[i].family)
    if (!ok) continue
    const pairs = members.map((giver, i) => ({ giver: giver.name, receiver: receivers[i].name }))
    if (avoidMutual && hasMutual(pairs)) continue
    return pairs
  }
  throw new Error('Could not find a valid draw. Check the family lists and options.')
}

function hasMutual(pairs) {
  const to = new Map(pairs.map((p) => [p.giver, p.receiver]))
  return pairs.some((p) => to.get(p.receiver) === p.giver)
}

export function drawAll(families, groups, options) {
  const result = {}
  for (const group of groups) {
    const members = membersOf(families, group)
    assertFeasible(members, group)
    result[group] = drawGroup(members, options)
  }
  return result
}

export function validate(families, groups, result) {
  const problems = []
  for (const group of groups) {
    const members = membersOf(families, group)
    const familyOf = new Map(members.map((m) => [m.name, m.family]))
    const pairs = result[group] ?? []
    const givers = new Set(pairs.map((p) => p.giver))
    const receivers = new Set(pairs.map((p) => p.receiver))
    if (members.length >= 2 && (givers.size !== members.length || pairs.length !== members.length))
      problems.push(`${group}: not everyone gives exactly once`)
    if (members.length >= 2 && receivers.size !== members.length)
      problems.push(`${group}: not everyone receives exactly once`)
    for (const p of pairs) {
      if (!familyOf.has(p.giver) || !familyOf.has(p.receiver))
        problems.push(`${group}: unknown person in ${p.giver} -> ${p.receiver}`)
      else if (familyOf.get(p.giver) === familyOf.get(p.receiver))
        problems.push(`${group}: ${p.giver} drew their own family member ${p.receiver}`)
    }
  }
  return problems
}
