// pages/child-detail/child-detail.js
const app = getApp()

Page({
  data: {
    childOpenid: '',
    child: {},
    recentRecords: [],
    loading: false
  },

  onLoad(options) {
    if (options.openid) {
      this.setData({ childOpenid: options.openid })
      this.loadChildData()
    }
  },

  loadChildData() {
    const { childOpenid } = this.data

    if (!childOpenid) {
      console.error('缺少孩子openid')
      return
    }

    this.setData({ loading: true })

    // 获取孩子的用户信息和今日数据
    const db = wx.cloud.database()

    // 1. 获取孩子信息
    db.collection('users').where({
      openid: childOpenid
    }).get().then(res => {
      if (res.data.length > 0) {
        const userInfo = res.data[0]
        this.setData({
          'child.nickName': userInfo.nickName || '孩子',
          'child.phone': userInfo.phone || ''
        })
      }
    })

    // 2. 获取今日学习数据
    const today = new Date()
    const todayStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`

    db.collection('learning_stats').where({
      openid: childOpenid,
      date: todayStr
    }).get().then(res => {
      if (res.data.length > 0) {
        const todayStats = res.data[0]
        this.setData({
          'child.todayLearned': todayStats.learnedToday || 0,
          'child.todayReviewed': todayStats.reviewedToday || 0,
          'child.streakDays': todayStats.streakDays || 0,
          'child.totalLearned': todayStats.totalLearned || 0
        })
      }
      this.setData({ loading: false })
    }).catch(err => {
      console.error('获取孩子数据失败:', err)
      this.setData({ loading: false })
    })
  },

  onRefresh() {
    this.loadChildData()
  }
})