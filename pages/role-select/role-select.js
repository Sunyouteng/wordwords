// pages/role-select/role-select.js
const app = getApp()

Page({
  data: {
    selecting: false,
    loggingIn: false
  },

  onLoad() {
    // 检查是否已经选择过角色
    const role = wx.getStorageSync('role')
    const openid = wx.getStorageSync('openid')

    if (role && openid) {
      // 已选择角色且已登录，直接跳转
      this.navigateToRole(role)
    }
  },

  onSelectStudent() {
    if (this.data.selecting) return
    this.setData({ selecting: true })

    // 先登录获取 openid
    app.doLogin((res) => {
      if (res.success) {
        app.selectRole('student', () => {
          this.navigateToRole('student')
        })
      } else {
        this.setData({ selecting: false })
        wx.showToast({ title: '登录失败', icon: 'none' })
      }
    })
  },

  onSelectParent() {
    if (this.data.selecting) return
    this.setData({ selecting: true })

    // 先登录获取 openid
    app.doLogin((res) => {
      if (res.success) {
        app.selectRole('parent', () => {
          this.navigateToRole('parent')
        })
      } else {
        this.setData({ selecting: false })
        wx.showToast({ title: '登录失败', icon: 'none' })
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