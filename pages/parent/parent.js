// pages/parent/parent.js
const app = getApp()

Page({
  data: {
    children: [],
    loading: false
  },

  onLoad() {
    this.loadChildren()
  },

  onShow() {
    this.loadChildren()
  },

  loadChildren() {
    const openid = app.globalData.openid || wx.getStorageSync('openid')

    if (!openid) {
      console.log('未登录，无法获取孩子列表')
      return
    }

    this.setData({ loading: true })

    wx.cloud.callFunction({
      name: 'getMyChildren',
      data: { parentOpenid: openid },
      success: (res) => {
        console.log('getMyChildren返回:', res)
        if (res.result && res.result.success) {
          this.setData({ children: res.result.children })
        } else {
          console.error('获取孩子列表失败:', res.result?.error)
          wx.showToast({
            title: res.result?.error || '获取孩子列表失败',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        console.error('调用getMyChildren失败:', err)
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        })
      },
      complete: () => {
        this.setData({ loading: false })
      }
    })
  },

  onAddChild() {
    wx.navigateTo({ url: '/pages/bind-child/bind-child' })
  },

  onViewChild(e) {
    const childOpenid = e.currentTarget.dataset.openid
    wx.navigateTo({
      url: `/pages/child-detail/child-detail?openid=${childOpenid}`
    })
  }
})