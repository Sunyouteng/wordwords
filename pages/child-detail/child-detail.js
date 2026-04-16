// pages/child-detail/child-detail.js
const app = getApp()

Page({
  data: {
    childId: '',
    child: {},
    todayStudyTime: 0,
    loading: true
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ childId: options.id })
      this.loadChildData()
    }
  },

  loadChildData() {
    this.setData({ loading: true })

    const parentOpenid = app.globalData.openid || wx.getStorageSync('openid')

    wx.cloud.callFunction({
      name: 'getMyChildren',
      data: {
        parentOpenid: parentOpenid
      },
      success: res => {
        if (res.result && res.result.success) {
          const children = res.result.children || []
          const child = children.find(c => c.openid === this.data.childId)

          if (child) {
            // 计算学习时长（秒转为分钟）
            const todayDurationMinutes = child.todayDuration ? Math.round(child.todayDuration / 60) : 0
            child.todayDurationMinutes = todayDurationMinutes
            this.setData({
              child: child,
              loading: false
            })
          } else {
            wx.showToast({ title: '未找到孩子信息', icon: 'none' })
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
          }
        } else {
          this.setData({ loading: false })
          wx.showToast({ title: '获取失败', icon: 'none' })
        }
      },
      fail: err => {
        console.error('获取孩子详情失败:', err)
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误', icon: 'none' })
      }
    })
  },

  onRefresh() {
    this.loadChildData()
  }
})
