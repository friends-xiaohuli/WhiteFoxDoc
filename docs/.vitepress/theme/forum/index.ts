import type { App } from 'vue'
import ForumLayout from './ForumLayout.vue'
export function registerForum(app: App) {
  app.component('ForumLayout', ForumLayout)
}
