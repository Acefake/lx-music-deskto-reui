// import Vue from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import Artist from './views/Artist.vue'
import Explore from './views/Explore.vue'
import Search from './views/Search/index.vue'
import SongList from './views/songList/List/index.vue'
import SongListDetail from './views/songList/Detail/index.vue'
import Leaderboard from './views/Leaderboard/index.vue'
import List from './views/List/index.vue'
import Setting from './views/Setting/index.vue'


const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/artist', name: 'Artist', component: Artist },
    { path: '/explore', name: 'Explore', component: Explore },
    {
      path: '/search',
      name: 'Search',
      component: Search,
      meta: {
        name: 'Search',
      },
    },
    {
      path: '/songList/list',
      name: 'SongList',
      component: SongList,
      meta: {
        name: 'SongList',
      },
    },
    {
      path: '/songList/detail',
      name: 'SongListDetail',
      component: SongListDetail,
      meta: {
        name: 'SongList',
      },
    },
    {
      path: '/leaderboard',
      name: 'Leaderboard',
      component: Leaderboard,
      meta: {
        name: 'Leaderboard',
      },
    },
    {
      path: '/list',
      name: 'List',
      component: List,
      meta: {
        name: 'List',
      },
    },
    {
      path: '/setting',
      name: 'Setting',
      component: Setting,
      meta: {
        name: 'Setting',
      },
    },
    { path: '/:pathMatch(.*)*', redirect: '/explore' },
  ],
  linkActiveClass: 'active-link',
  linkExactActiveClass: 'exact-active-link',
})


export default router
