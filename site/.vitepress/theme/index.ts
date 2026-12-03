import { h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import BookLanding from './components/BookLanding.vue';
import FullBookBanner from './components/FullBookBanner.vue';
import ImageLightbox from './components/ImageLightbox.vue';
import ArchDrawer from './components/ArchDrawer.vue';
import ArchDrawerToggle from './components/ArchDrawerToggle.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => h(ArchDrawerToggle),
      'layout-bottom': () => h(ImageLightbox),
    });
  },
  enhanceApp({ app }) {
    app.component('BookLanding', BookLanding);
    app.component('FullBookBanner', FullBookBanner);
    app.component('ArchDrawer', ArchDrawer);
  },
} satisfies Theme;
