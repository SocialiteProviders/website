const categories = require('../../providers')
const contributors = require('../../contributors.json')
const popular = require('../../popular.json')
const { blogPages, applyBlogLastUpdated, sitemapDateFormatter } = require('./lib/blog')

// Provider READMEs may carry YAML frontmatter (e.g. `category`) used by the
// tooling in SocialiteProviders/Providers. Strip it before the content is
// prepended to, since frontmatter is only parsed when it starts at line 1 —
// otherwise the `---` is read as a setext underline and the keys render as a
// heading on the page.
const stripFrontmatter = md =>
  typeof md === 'string' ? md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '') : md

const generatedSidebar = categories.map(cat => {
  return {
    title: cat.name,
    collapsable: cat.collapsable || false,
    children: cat.providers.map(c => {
      return [`/${c.slug}/`, c.name]
    }),
  }
})

const allProviders = categories.flatMap(cat => cat.providers)

const popularSidebar = {
  title: 'Popular',
  collapsable: false,
  // The page's headings are already listed under its own category
  sidebarDepth: 0,
  children: popular
    .map(slug => allProviders.find(c => c.slug === slug))
    .filter(Boolean)
    .map(c => [`/${c.slug}/`, c.name]),
}

module.exports = {
  title: 'Socialite Providers',
  description: 'A Collection of Providers for Laravel Socialite',
  dest: './dist',

  themeConfig: {
    algolia: {
      appId: 'A7BSU83FZM',
      apiKey: '92e81691e183f041adb7d541c5061689',
      indexName: 'socialiteproviders',
      algoliaOptions: { hitsPerPage: 10 },
    },
    providerCount: categories.reduce((count, cat) => count + cat.providers.length, 0),
    sidebarDepth: 1,
    nav: [
      { text: 'About / FAQ', link: '/about/' },
      { text: 'Contribute', link: '/contribute/' },
      { text: 'Github', link: 'https://github.com/SocialiteProviders' },
      { text: 'Packagist', link: 'https://packagist.org/packages/socialiteproviders/' },
      { text: 'Blog', link: '/blog/' },
    ],
    sidebar: {
      '/blog/': [],
      '/': [
        {
          title: 'Documentation',
          collapsable: false,
          children: [
            ['/about/', 'About / FAQ'],
            ['/usage/', 'Installation & Usage'],
            ['/contribute/', 'Contribute'],
          ],
        },
        popularSidebar,
      ].concat(generatedSidebar),
    },
  },
  extendPageData ($page) {
    applyBlogLastUpdated($page)
  },
  async additionalPages () {
    let allProviders = []

    categories.map(cat => {
      cat.providers.map(c => {
        if (cat.name === 'Deprecated') c.deprecated = true
        allProviders.push(c)
      })
    })

    const axios = require('axios')
    const { mapLimit } = require('async')

    const blog = await blogPages()
    module.exports.themeConfig.sidebar['/blog/'] = blog.sidebar

    const providerPages = await mapLimit(allProviders, 3, async (provider) => {
      if (!global['REPO_CACHE']) global['REPO_CACHE'] = {}

      if (!global['REPO_CACHE'][provider.slug]) {
        let content
        try {
          const res = await axios.get(`https://raw.githubusercontent.com/SocialiteProviders/${provider.slug}/master/README.md`)
          content = stripFrontmatter(res.data)
        } catch (e) {
          console.error(`Failed to fetch readme for ${provider.slug}: ${e}`)
          content = ''
        }

        content = `<ProviderHeader slug="${provider.slug}" :maintainers='${JSON.stringify(provider.maintainers)}' :contributors='${JSON.stringify(contributors[provider.slug] || [])}'></ProviderHeader>\n` +
          content

        if (provider.deprecated) {
          content = `::: danger
This provider is deprecated. Please see the [GitHub Repo](https://github.com/SocialiteProviders/${provider.slug}) for more information
:::\n` + content
        }

        global['REPO_CACHE'][provider.slug] = {
          path: `/${provider.slug}/`,
          content,
        }
      }

      return global['REPO_CACHE'][provider.slug]
    })

    return providerPages.concat(blog.pages)
  },
  head: [
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-icon-180x180.png' }],
    ['link', { rel: 'icon" type="image/png', sizes: '32x32', href: '/favicon-32x32.png' }],
    ['link', { rel: 'icon" type="image/png', sizes: '16x16', href: '/favicon-16x16.png' }],
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    ['style', {}, 'img + .icon.outbound {display: none;}'],
  ],
  extraWatchFiles: [
    '../../providers.js',
  ],
  plugins: [
    [
      '@vuepress/google-analytics',
      {
        'ga': 'UA-174251203-1',
      },
    ],
    [
      'sitemap',
      {
        hostname: 'https://socialiteproviders.com',
        exclude: ['/404.html'],
        dateFormatter: sitemapDateFormatter,
      },
    ]
  ],
}


