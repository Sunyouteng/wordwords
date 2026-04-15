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
    // 从本地存储获取孩子列表
    const childrenList = wx.getStorageSync('childrenList') || []
    this.setData({ children: childrenList })
  },

  onAddChild() {
    wx.navigateTo({ url: '/pages/bind-child/bind-child' })
  },

  onViewChild(e) {
    const childId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/child-detail/child-detail?id=${childId}`
    })
  },

  onRemoveChild(e) {
    const childId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认移除',
      content: '确定要移除与该孩子的绑定关系吗？',
      success: (res) => {
        if (res.confirm) {
          const childrenList = wx.getStorageSync('childrenList') || []
          const newList = childrenList.filter(c => c.id !== childId)
          wx.setStorageSync('childrenList', newList)
          this.setData({ children: newList })
          wx.showToast({ title: '已移除', icon: 'success' })
        }
      }
    })
  }
})