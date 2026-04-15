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

    wx.cloud.callFunction({
      name: 'login',
      success: res => {
        const openid = res.result?.openid || 'user_' + Date.now()
        app.globalData.openid = openid
        app.globalData.isLoggedIn = true
        wx.setStorageSync('openid', openid)
        wx.setStorageSync('isLoggedIn', true)

        app.selectRole('student', () => {
          this.navigateToRole('student')
        })
      },
      fail: err => {
        wx.showToast({ title: '云函数调用失败', icon: 'none' })
        this.setData({ selecting: false })
      }
    })
  },

  onSelectParent() {
    if (this.data.selecting) return
    this.setData({ selecting: true })

    wx.cloud.callFunction({
      name: 'login',
      success: res => {
        if (!res.result?.success) {
          wx.showToast({ title: res.result?.error || '登录失败', icon: 'none' })
          this.setData({ selecting: false })
          return
        }
        const openid = res.result.openid
        app.globalData.openid = openid
        app.globalData.isLoggedIn = true
        wx.setStorageSync('openid', openid)
        wx.setStorageSync('isLoggedIn', true)

        app.selectRole('parent', () => {
          this.navigateToRole('parent')
        })
      },
      fail: err => {
        wx.showToast({ title: '云函数调用失败', icon: 'none' })
        this.setData({ selecting: false })
      }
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