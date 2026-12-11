import { families, groups } from '../src/data/families.js'
import { drawAll, validate } from '../src/lib/pairing.js'

const avoidMutual = process.argv.includes('--no-swaps')
const result = drawAll(families, groups, { avoidMutual })
const problems = validate(families, groups, result)
if (problems.length) throw new Error(problems.join('; '))
for (const group of groups) {
  console.log(`\n${group}`)
  for (const { giver, receiver } of result[group]) console.log(`  ${giver} has ${receiver}`)
}
