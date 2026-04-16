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
    this.setData({ loading: true })

    const parentOpenid = app.globalData.openid || wx.getStorageSync('openid')

    wx.cloud.callFunction({
      name: 'getMyChildren',
      data: {
        parentOpenid: parentOpenid
      },
      success: res => {
        if (res.result && res.result.success) {
          this.setData({
            children: res.result.children || [],
            loading: false
          })
        } else {
          this.setData({ children: [], loading: false })
        }
      },
      fail: err => {
        console.error('获取孩子列表失败:', err)
        this.setData({ children: [], loading: false })
      }
    })
  },

  onAddChild() {
    wx.navigateTo({ url: '/pages/bind-child/bind-child' })
  },

  onViewChild(e) {
    const childId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/child-detail/child-detail?id=${childId}`
    })
  }
})
