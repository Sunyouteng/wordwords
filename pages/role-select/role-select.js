// pages/role-select/role-select.js
const app = getApp()

Page({
  data: {
    selecting: false
  },

  onLoad() {
    // 检查是否已经选择过角色
    const role = wx.getStorageSync('role')

    if (role) {
      // 已选择角色，直接跳转
      this.navigateToRole(role)
    }
  },

  onSelectStudent() {
    if (this.data.selecting) return
    this.setData({ selecting: true })

    // 模拟登录（生成临时openid）
    const openid = 'user_' + Date.now()
    app.globalData.openid = openid
    app.globalData.isLoggedIn = true
    wx.setStorageSync('openid', openid)
    wx.setStorageSync('isLoggedIn', true)

    app.selectRole('student', () => {
      this.navigateToRole('student')
    })
  },

  onSelectParent() {
    if (this.data.selecting) return
    this.setData({ selecting: true })

    // 模拟登录（生成临时openid）
    const openid = 'user_' + Date.now()
    app.globalData.openid = openid
    app.globalData.isLoggedIn = true
    wx.setStorageSync('openid', openid)
    wx.setStorageSync('isLoggedIn', true)

    app.selectRole('parent', () => {
      this.navigateToRole('parent')
    })
  },

  navigateToRole(role) {
    if (role === 'student') {
      // 跳转到首页（学生端）
      wx.switchTab({ url: '/pages/index/index' })
    } else {
      // 跳转到家长端
      wx.navigateTo({ url: '/pages/parent/parent' })
    }
  }
})