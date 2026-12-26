import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import CasesPage from './pages/cases/CasesPage.vue'
import LabPage from './pages/experiment/LabPage.vue'
import MatrixPage from './pages/matrix/MatrixPage.vue'
import 'uno.css'
import './styles/base.css'
import './styles/controls.css'
import './styles/board.css'
import './styles/handheld.css'
import './styles/pocket.css'
import './styles/app.css'

const router = createRouter({
  history: createWebHashHistory(),
  // 新版本在另一窗口激活后旧缓存会被清理，三个本地页面一并加载以免旧窗口切页失败。
  routes: [
    { path: '/', component: MatrixPage },
    { path: '/lab', component: LabPage },
    { path: '/cases', component: CasesPage },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: (to, from, saved) => {
    if (to.path === from.path || to.path === '/cases')
      return false
    return saved ?? { top: 0 }
  },
})
// 浏览器返回时优先退出最上层对话框，正常按钮跳转和分享链接不受影响。
let position = window.history.state?.position ?? 0
router.beforeEach(() => {
  if (window.history.state?.position >= position)
    return
  const top = Array.from(document.querySelectorAll('dialog[open]')).at(-1)
  if (top) {
    top.dispatchEvent(new Event('cancel', { cancelable: true }))
    return false
  }
})
router.afterEach((_to, _from, failure) => {
  if (!failure)
    position = window.history.state?.position ?? 0
})
createApp(App).use(router).mount('#app')
