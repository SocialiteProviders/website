<template>
    <div class="container">
        <div class="people">
            <div class="maintainer">
                <span>Maintained By</span>
                <a v-for="p in maintainedBy" :key="p.login" target="_blank" :href="`https://github.com/${p.login}`">
                    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>GitHub icon</title><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
                    {{ p.login }}<small v-if="p.prs"> {{ p.prs }}</small>
                </a>
            </div>
            <div v-if="contributedBy.length" class="contributors">
                Contributors:
                <template v-for="(p, i) in contributedBy.slice(0, limit)"><template v-if="i">, </template><a :key="p.login" target="_blank" :href="`https://github.com/${p.login}`">{{ p.login }}</a> {{ p.prs }}</template>
                <span v-if="contributedBy.length > limit" class="more" tabindex="0">+{{ contributedBy.length - limit }} more
                    <span class="more-list">
                        <strong>Contributors by merged PR count</strong>
                        <span v-for="p in contributedBy.slice(limit)" :key="p.login"><a target="_blank" :href="`https://github.com/${p.login}`">{{ p.login }}</a> {{ p.prs }}</span>
                    </span>
                </span>
            </div>
        </div>
        <a class="btn" :href="`https://github.com/SocialiteProviders/${slug}`">
            <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>GitHub icon</title><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
            <span>Github Repo</span>
        </a>
        <div class="divider">|</div>
        <a class="edit" :href="`https://github.com/SocialiteProviders/${slug}/edit/master/README.md`">
            Edit
        </a>
    </div>
</template>

<script>
  export default {
    name: 'ChannelHeader',
    props: {
      slug: String,
      maintainers: Array,
      contributors: { type: Array, default: () => [] },
    },
    data: () => ({ limit: 3 }),
    computed: {
      maintainedBy () {
        const listed = (this.maintainers || []).map(login => this.contributors.find(c => this.same(c.login, login)) || { login })
        const earned = this.contributors.filter(c => (c.author || c.prs > 5) && !listed.includes(c))
        const all = listed.concat(earned).sort((a, b) => (b.prs || 0) - (a.prs || 0))
        return all.length ? all : [{ login: 'atymic' }]
      },
      contributedBy () {
        return this.contributors.filter(c => !this.maintainedBy.some(m => this.same(m.login, c.login)))
      },
    },
    methods: {
      same: (a, b) => a.toLowerCase() === b.toLowerCase(),
    },
  }
</script>

<style scoped>
    svg {
        height: 1.5em;
    }

    .container {
        display: flex;
        align-items: center;
    }
    .container a {
        color: #2c3e50;
    }

    .spacer {
        flex-grow: 1;
    }

    .divider {
        margin-left: 0.5em;
        margin-right: 0.5em;
    }

    .btn {
        width: auto;
        display: flex;
        align-items: center;
    }

    .btn span {
        margin-left: 0.5em;
    }

    .edit {
        font-size: 0.9em;
    }
    .people {
        flex: 1;
    }

    .maintainer {
        line-height: 2;
    }

    .maintainer span {
        margin-right: 0.5em;
        font-size: 0.9em;
        color: #b7b7bc;
    }

    .maintainer a {
        color: #2d3748;
        font-size: 0.9em;
        padding: 0.3em 0.5em 0.3em 0.5em;
        background-color: #e2e8f0;
        margin-right: 0.5em;
        border-radius: 0.5em;
        white-space: nowrap;
    }
    .contributors {
        font-size: 0.8em;
        line-height: 1.5;
        margin-top: 0.2em;
        color: #8a8a93;
    }
    .contributors {
        position: relative;
    }
    .more {
        margin-left: 0.3em;
        cursor: pointer;
        text-decoration: underline dotted;
    }
    .more-list {
        display: flex;
        flex-wrap: wrap;
        visibility: hidden;
        /* Stay open briefly after the pointer leaves */
        transition: visibility 0s 0.4s;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        z-index: 5;
        padding: 0.6em 0.8em;
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 0.5em;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    .more:hover .more-list,
    .more:focus .more-list,
    .more:focus-within .more-list {
        visibility: visible;
        transition-delay: 0s;
    }
    .more-list strong {
        flex-basis: 100%;
        margin-bottom: 0.3em;
    }
    .more-list > span {
        margin-right: 1em;
        white-space: nowrap;
    }
    .contributors a {
        color: #5a6677;
        font-weight: 400;
    }
    .maintainer small {
        color: #718096;
    }
    .maintainer a svg {
        height: 0.9em;
        margin-right: 0.1em;
    }
</style>
