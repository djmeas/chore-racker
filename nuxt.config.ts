export default defineNuxtConfig({
  compatibilityDate: '2024-12-18',
  devtools: { enabled: true },

  modules: ['@nuxt/ui'],

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  },

  app: {
    head: {
      title: 'Tariguro',
      meta: [
        { name: 'description', content: 'Track your activities and view statistics' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Anybody:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600&display=swap' }
      ]
    }
  }
})

