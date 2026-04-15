// pages/child-detail/child-detail.js
const app = getApp()

Page({
  data: {
    childId: '',
    child: {},
    loading: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ childId: options.id })
      this.loadChildData()
    }
  },

  loadChildData() {
    const { childId } = this.data
    const childrenList = wx.getStorageSync('childrenList') || []
    const child = childrenList.find(c => c.id === childId)

    if (child) {
      this.setData({ child })
    } else {
      wx.showToast({ title: '未找到孩子信息', icon: 'none' })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  onRefresh() {
    this.loadChildData()
  }
})