# Socialite Providers Website

Our site is built with [Vuepress](https://vuepress.vuejs.org/). 


## Building

```bash
yarn dev # Run developmnent server
yarn build # Build the static site
```

## Adding new Channels

Open `providers.js` and add your channel to the correct category. The slug should be set as the github repository name.
`maintainers` is a list of github usernames that maintain the channel (they appear in the header of the channel page on the website).
The original author and anyone with more than 5 merged PRs to the channel are added to it automatically, so it can usually be left empty.

Contributors and their merged PR counts come from `contributors.json`. Each deploy refreshes it when `GITHUB_TOKEN` is set in Netlify, and falls back to the committed file otherwise. To refresh the committed file, run `GITHUB_TOKEN=xxx yarn contributors`.

The Popular section of the sidebar comes from `popular.json`, the top 10 providers by monthly Packagist downloads. Each deploy refreshes it too, or run `yarn popular`.

This will add the channel to the sidebar, and pull in the `README.md` from the repository during the build. 

```js
...

name: 'Social / Platform', providers: [
      {
        slug: 'Apple', name: 'Apple',
        maintainers: [],
      },
      {
        slug: 'Auth0', name: 'Auth0',
        maintainers: [],
      },

...
```


## Deploying
This website is deployed automatically using [Netlify](https://app.netlify.com).
   
Branch previews are build for each PR.

## Contribution

Contributions are welcome. Feel free to create an Issue or PR.
