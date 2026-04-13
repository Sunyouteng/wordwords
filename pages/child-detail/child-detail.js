// pages/child-detail/child-detail.js
Page({
  data: {
    childId: '',
    child: {},
    recentRecords: []
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ childId: options.id })
      this.loadChildData()
    }
  },

  loadChildData() {
    // TODO: 从云数据库获取孩子详细数据
    const childrenList = wx.getStorageSync('childrenList') || []
    const child = childrenList.find(c => c.id === this.data.childId) || {}

    // 模拟数据
    const mockChild = {
      id: this.data.childId,
      name: child.name || '孩子',
      phone: child.phone || '',
      todayWords: 15,
      todayReview: 32,
      streakDays: 7,
      progress: 35,
      learnedWords: 350,
      totalWords: 1000
    }

    const mockRecords = [
      { day: '今天', month: '4', newWords: 15, reviewWords: 32 },
      { day: '昨天', month: '4', newWords: 10, reviewWords: 25 },
      { day: '前天', month: '4', newWords: 12, reviewWords: 30 }
    ]

    this.setData({
      child: mockChild,
      recentRecords: mockRecords
    })
  }
})
