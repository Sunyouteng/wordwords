// pages/child-detail/child-detail.js
const app = getApp()

Page({
  data: {
    childId: '',
    child: {},
    todayStudyTime: 0,
    todayStudyRecords: []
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

      // 获取学习记录
      const studyRecords = wx.getStorageSync('studyRecords') || []
      const todayStr = this.getTodayString()

      // 计算今日学习时长
      const todayRecords = studyRecords.filter(r => r.date === todayStr)
      const todayStudyTime = todayRecords.reduce((sum, r) => sum + r.duration, 0)

      // 格式化学习时长显示
      let studyTimeText = todayStudyTime + '秒'
      if (todayStudyTime > 60) {
        studyTimeText = (todayStudyTime / 60).toFixed(1) + '分钟'
      }

      this.setData({
        todayStudyTime: todayStudyTime,
        studyTimeText: studyTimeText,
        todayStudyRecords: todayRecords
      })
    } else {
      wx.showToast({ title: '未找到孩子信息', icon: 'none' })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  getTodayString() {
    const now = new Date()
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  },

  onRefresh() {
    this.loadChildData()
  }
})