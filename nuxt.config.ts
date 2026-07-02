// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  ssr: false,

  experimental: {
    viteEnvironmentApi: true,
  },

  typescript: {
    strict: true,
    typeCheck: true,
  },

  modules: ['@nuxtjs/google-fonts'],

  googleFonts: {
    families: {
      'Special Elite': [400],
      Lora: {
        wght: [500, 600],
        ital: [400, 500],
      },
      Inter: [400, 500, 600],
    },
    display: 'swap',
    preload: true,
    prefetch: true,
    download: true,
  },
})
