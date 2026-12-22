// Regenerates contributors.json from the merged PRs in SocialiteProviders/Providers.
// Usage: GITHUB_TOKEN=xxx yarn contributors
const { writeFileSync } = require('fs')
const { join } = require('path')
const axios = require('axios')
const categories = require('../providers')

// PRs touching more providers than this are repo-wide sweeps, not work on a provider.
const MAX_PROVIDERS_PER_PR = 5

// Providers whose directory was renamed to something else entirely.
const RENAMED = { moikrug: 'habrcareer' }

// Directories were also re-cased over the years, so compare them in lower case.
const toKey = directory => RENAMED[directory.toLowerCase()] || directory.toLowerCase()

const QUERY = `query ($direction: OrderDirection!, $after: String) {
  repository(owner: "SocialiteProviders", name: "Providers") {
    pullRequests(states: MERGED, first: 50, after: $after, orderBy: { field: CREATED_AT, direction: $direction }) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes {
        number
        author { login __typename }
        files(first: 100) { totalCount nodes { path changeType } }
      }
    }
  }
}`

const headers = { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }

// Reads half of the PRs, so that both ends can be fetched at the same time.
async function fetchHalf (direction) {
  const prs = []
  let after = null

  for (;;) {
    const { data } = await axios.post('https://api.github.com/graphql', { query: QUERY, variables: { direction, after } }, { headers, timeout: 30000 })
    if (data.errors) throw new Error(JSON.stringify(data.errors))

    const page = data.data.repository.pullRequests
    prs.push(...page.nodes)
    if (prs.length >= page.totalCount / 2 || !page.pageInfo.hasNextPage) return prs
    after = page.pageInfo.endCursor
  }
}

function tally (prs, directories) {
  const providers = {}

  for (const pr of prs.sort((a, b) => a.number - b.number)) {
    if (!pr.author || pr.author.__typename !== 'User' || !pr.files || pr.files.totalCount > 100) continue

    const touched = new Map()
    for (const { path, changeType } of pr.files.nodes) {
      const [, directory, file] = path.match(/^src\/([^/]+)\/(.+)$/) || []
      if (!directory) continue
      const key = toKey(directory)
      touched.set(key, touched.get(key) || (file === 'composer.json' && changeType === 'ADDED'))
    }
    if (touched.size > MAX_PROVIDERS_PER_PR) continue

    for (const [key, added] of touched) {
      const provider = providers[key] = providers[key] || { author: null, prs: {} }
      if (added && !provider.author) provider.author = pr.author.login
      provider.prs[pr.author.login] = (provider.prs[pr.author.login] || 0) + 1
    }
  }

  const result = {}
  for (const { slug } of categories.flatMap(category => category.providers)) {
    const provider = providers[toKey(directories[slug] || slug)]
    if (!provider) continue

    result[slug] = Object.entries(provider.prs)
      .map(([login, prs]) => login === provider.author ? { login, prs, author: true } : { login, prs })
      .sort((a, b) => b.prs - a.prs || a.login.localeCompare(b.login))
  }
  return result
}

async function main () {
  if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is required')

  const [oldest, newest, overrides] = await Promise.all([
    fetchHalf('ASC'),
    fetchHalf('DESC'),
    axios.get('https://raw.githubusercontent.com/SocialiteProviders/Providers/master/split-overrides.json', { timeout: 30000 }),
  ])
  const prs = [...new Map([...oldest, ...newest].map(pr => [pr.number, pr])).values()]
  const directories = Object.fromEntries(Object.entries(overrides.data).map(([directory, slug]) => [slug, directory]))
  const contributors = tally(prs, directories)

  const lines = Object.entries(contributors).map(([slug, list]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(list)}`)
  writeFileSync(join(__dirname, '../contributors.json'), `{\n${lines.join(',\n')}\n}\n`)
  console.log(`${prs.length} PRs, ${lines.length} providers`)
}

main().catch(e => {
  console.error(e.message)
  process.exit(1)
})
