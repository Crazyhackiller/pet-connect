import { defineConfig } from 'vite';

export default defineConfig({
  root: './',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: './index.html',
        register: './register.html',
        home: './home.html',
        petDetails: './pet-details.html',
        cart: './cart.html',
        sellPet: './sell-pet.html',
        referEarn: './refer-earn.html',
        account: './account.html',
      }
    }
  },
  server: {
    port: 3000,
    open: true
  }
});