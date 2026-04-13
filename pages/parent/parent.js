// pages/parent/parent.js
const app = getApp()

Page({
  data: {
    children: []
  },

  onLoad() {
    this.loadChildren()
  },

  onShow() {
    this.loadChildren()
  },

  loadChildren() {
    // TODO: 从云数据库获取已绑定的孩子列表
    // 暂时使用模拟数据
    const children = wx.getStorageSync('childrenList') || []
    this.setData({ children })
  },

  onAddChild() {
    wx.navigateTo({ url: '/pages/bind-child/bind-child' })
  },

  onViewChild(e) {
    const childId = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/child-detail/child-detail?id=' + childId })
  }
})
