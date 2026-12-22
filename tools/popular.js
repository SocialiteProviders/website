// Regenerates popular.json, the most installed providers on Packagist over the last month.
// Usage: yarn popular
const { writeFileSync } = require('fs')
const { join } = require('path')
const axios = require('axios')
const { mapLimit } = require('async')
const categories = require('../providers')

const LIMIT = 10

const get = async path => (await axios.get(`https://packagist.org/${path}`, { timeout: 30000 })).data

async function main () {
  const slugs = new Map(categories
    .filter(category => category.name !== 'Deprecated')
    .flatMap(category => category.providers)
    .map(({ slug }) => [slug.toLowerCase(), slug]))

  const { packageNames } = await get('packages/list.json?vendor=socialiteproviders')
  const packages = await mapLimit(packageNames, 8, async name => {
    const { repository, downloads } = (await get(`packages/${name}.json`)).package
    // Package names don't always match the slug, but the repository does.
    return { slug: slugs.get(repository.split('/').pop().toLowerCase()), downloads: downloads.monthly }
  })

  const popular = packages
    .filter(({ slug }) => slug)
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, LIMIT)
  if (popular.length < LIMIT) throw new Error(`Only found ${popular.length} providers on Packagist`)

  writeFileSync(join(__dirname, '../popular.json'), `${JSON.stringify(popular.map(({ slug }) => slug), null, 2)}\n`)
  console.log(popular.map(({ slug, downloads }) => `${slug} ${downloads}`).join('\n'))
}

main().catch(e => {
  console.error(e.message)
  process.exit(1)
})
