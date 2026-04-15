// pages/my/my.js
const app = getApp()

Page({
  data: {
    userInfo: null,
    role: null,
    showRoleModal: false,
    showPlanModal: false,
    showFavoritesModal: false,
    favorites: [],
    favoritesCount: 0,
    plan: {
      dailyNewWords: 10,
      dailyReviewWords: 20
    }
  },

  onLoad() {
    this.loadUserInfo()
    this.loadPlan()
    this.loadFavoritesCount()
  },

  onShow() {
    this.loadUserInfo()
    this.loadFavoritesCount()
  },

  loadUserInfo() {
    this.setData({
      userInfo: app.globalData.userInfo,
      role: app.globalData.role
    })
  },

  loadPlan() {
    // 从本地存储加载学习计划
    const plan = wx.getStorageSync('learningPlan')
    if (plan) {
      this.setData({ plan })
    }
  },

  loadFavoritesCount() {
    const favorites = wx.getStorageSync('favorites') || []
    this.setData({ favoritesCount: favorites.length })
  },

  loadFavorites() {
    const favorites = wx.getStorageSync('favorites') || []
    this.setData({ favorites })
  },

  savePlan() {
    wx.setStorageSync('learningPlan', this.data.plan)
    app.globalData.learningPlan = this.data.plan
  },

  // 收藏相关
  onShowFavorites() {
    this.loadFavorites()
    this.setData({ showFavoritesModal: true })
  },

  onCloseFavoritesModal() {
    this.setData({ showFavoritesModal: false })
  },

  onRemoveFavorite(e) {
    const word = e.currentTarget.dataset.word
    let favorites = wx.getStorageSync('favorites') || []
    favorites = favorites.filter(f => f.word !== word)
    wx.setStorageSync('favorites', favorites)
    this.setData({ favorites, favoritesCount: favorites.length })
    wx.showToast({ title: '已删除', icon: 'success' })
  },

  onSwitchRole() {
    this.setData({ showRoleModal: true })
  },

  onCloseRoleModal() {
    this.setData({ showRoleModal: false })
  },

  onSelectNewRole(e) {
    const newRole = e.currentTarget.dataset.role
    app.selectRole(newRole, (res) => {
      if (res.success) {
        this.setData({ role: newRole, showRoleModal: false })
        // 跳转到对应身份页面
        if (newRole === 'student') {
          wx.switchTab({ url: '/pages/index/index' })
        } else {
          wx.navigateTo({ url: '/pages/parent/parent' })
        }
      }
    })
  },

  onConfirmSwitch() {
    this.setData({ showRoleModal: false })
  },

  onLogout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.logout(() => {
            wx.reLaunch({ url: '/pages/role-select/role-select' })
          })
        }
      }
    })
  },

  // 学习计划相关
  onOpenPlanSettings() {
    this.setData({ showPlanModal: true })
  },

  onClosePlanModal() {
    this.setData({ showPlanModal: false })
  },

  onDecreaseNew() {
    const plan = this.data.plan
    if (plan.dailyNewWords > 1) {
      plan.dailyNewWords--
      this.setData({ plan })
    }
  },

  onIncreaseNew() {
    const plan = this.data.plan
    if (plan.dailyNewWords < 50) {
      plan.dailyNewWords++
      this.setData({ plan })
    }
  },

  onNewWordsInput(e) {
    const value = parseInt(e.detail.value) || 1
    const plan = this.data.plan
    plan.dailyNewWords = Math.max(1, Math.min(50, value))
    this.setData({ plan })
  },

  onDecreaseReview() {
    const plan = this.data.plan
    if (plan.dailyReviewWords > 1) {
      plan.dailyReviewWords--
      this.setData({ plan })
    }
  },

  onIncreaseReview() {
    const plan = this.data.plan
    if (plan.dailyReviewWords < 100) {
      plan.dailyReviewWords++
      this.setData({ plan })
    }
  },

  onReviewWordsInput(e) {
    const value = parseInt(e.detail.value) || 1
    const plan = this.data.plan
    plan.dailyReviewWords = Math.max(1, Math.min(100, value))
    this.setData({ plan })
  },

  onSelectPreset(e) {
    const newWords = parseInt(e.currentTarget.dataset.new)
    const reviewWords = parseInt(e.currentTarget.dataset.review)
    const plan = this.data.plan
    plan.dailyNewWords = newWords
    plan.dailyReviewWords = reviewWords
    this.setData({ plan })
  },

  onSavePlan() {
    this.savePlan()
    this.setData({ showPlanModal: false })
    wx.showToast({ title: '计划已保存', icon: 'success' })
  },

  onShowCalendar() {
    wx.navigateTo({ url: '/pages/calendar/calendar' })
  }
})
