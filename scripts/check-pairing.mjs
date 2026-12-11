import { families, groups } from '../src/data/families.js'
import { drawAll, drawGroup, validate, membersOf } from '../src/lib/pairing.js'

let failures = 0
const fail = (msg) => {
  failures++
  console.error('FAIL:', msg)
}

const RUNS = 20000
for (let i = 0; i < RUNS; i++) {
  for (const avoidMutual of [false, true]) {
    const problems = validate(families, groups, drawAll(families, groups, { avoidMutual }))
    if (problems.length) {
      fail(problems.join('; '))
      break
    }
  }
}
console.log(`Rule check: ${RUNS * 2} draws of the real family list`)

const small = [{ G: ['A', 'B'] }, { G: ['C'] }, { G: ['D'] }, { G: ['E'] }]
const members = membersOf(small, 'G')
const counts = new Map()
const N = 200000
for (let i = 0; i < N; i++) {
  const key = drawGroup(members)
    .map((p) => p.receiver)
    .join('')
  counts.set(key, (counts.get(key) ?? 0) + 1)
}
const values = [...counts.values()]
const expected = N / counts.size
const maxDev = Math.max(...values.map((v) => Math.abs(v - expected) / expected))
console.log(
  `Uniformity: ${counts.size} possible outcomes, largest deviation from even ${(maxDev * 100).toFixed(2)}%`
)
if (maxDev > 0.05) fail(`outcomes are not evenly likely (max deviation ${(maxDev * 100).toFixed(1)}%)`)

try {
  drawAll([{ G: ['A', 'B', 'C'] }, { G: ['D'] }], ['G'])
  fail('an impossible setup did not throw')
} catch {
  console.log('Impossible setup: rejected with an error')
}

if (failures) {
  console.error(`\n${failures} check(s) failed`)
  process.exit(1)
}
console.log('\nAll checks passed')
