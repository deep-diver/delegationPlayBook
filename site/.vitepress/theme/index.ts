import { h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import BookLanding from './components/BookLanding.vue';
import FullBookBanner from './components/FullBookBanner.vue';
import ImageLightbox from './components/ImageLightbox.vue';
import ArchDrawer from './components/ArchDrawer.vue';
import BookReaderToolbar from './components/BookReaderToolbar.vue';
import ChecklistCard from './components/ChecklistCard.vue';
import TemplateCard from './components/TemplateCard.vue';
import BookFlipReader from './components/BookFlipReader.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => h(BookReaderToolbar),
      'layout-bottom': () => h(ImageLightbox),
    });
  },
  enhanceApp({ app }) {
    app.component('BookLanding', BookLanding);
    app.component('FullBookBanner', FullBookBanner);
    app.component('ArchDrawer', ArchDrawer);
    app.component('ChecklistCard', ChecklistCard);
    app.component('TemplateCard', TemplateCard);
    app.component('BookFlipReader', BookFlipReader);
  },
} satisfies Theme;
