// pages/rank/rank.js
const app = getApp()

Page({
  data: {
    myRank: null,
    myProgress: 0,
    rankList: [],
    loading: true
  },

  onLoad() {
    this.loadRankingData()
  },

  onShow() {
    this.loadRankingData()
  },

  loadRankingData() {
    this.setData({ loading: true })

    // 获取当前用户数据
    const openid = app.globalData.openid || wx.getStorageSync('openid')
    const totalLearned = wx.getStorageSync('totalLearned') || 0
    const streakDays = wx.getStorageSync('streakDays') || 0

    // 从云端获取排行榜数据
    wx.cloud.callFunction({
      name: 'getRanking',
      success: res => {
        if (res.result && res.result.success) {
          const { list, myRank } = res.result
          this.setData({
            rankList: list || [],
            myRank: myRank,
            myProgress: totalLearned,
            loading: false
          })
        } else {
          // 使用本地模拟数据
          this.setMockData(totalLearned, streakDays)
        }
      },
      fail: err => {
        console.error('获取排名失败:', err)
        // 使用本地模拟数据
        this.setMockData(totalLearned, streakDays)
      }
    })
  },

  setMockData(totalLearned, streakDays) {
    // 模拟排名数据（本地临时方案）
    const mockList = [
      { rank: 1, nickName: '学习达人', totalLearned: 2500, streakDays: 45, avatar: '🥇' },
      { rank: 2, nickName: '单词狂人', totalLearned: 2100, streakDays: 38, avatar: '🥈' },
      { rank: 3, nickName: '努力奋斗', totalLearned: 1800, streakDays: 30, avatar: '🥉' },
      { rank: 4, nickName: '坚持不懈', totalLearned: 1500, streakDays: 25, avatar: '🌟' },
      { rank: 5, nickName: '积极学习', totalLearned: 1200, streakDays: 20, avatar: '✨' },
      { rank: 6, nickName: '加油向前', totalLearned: 900, streakDays: 15, avatar: '💪' },
      { rank: 7, nickName: '每天进步', totalLearned: 600, streakDays: 12, avatar: '📚' },
      { rank: 8, nickName: '勤奋学习', totalLearned: 300, streakDays: 8, avatar: '🎯' },
      { rank: 9, nickName: '努力学习', totalLearned: 150, streakDays: 5, avatar: '💯' },
      { rank: 10, nickName: '初露头角', totalLearned: 50, streakDays: 2, avatar: '🌱' }
    ]

    // 计算当前用户排名
    let myRank = null
    const userEntry = {
      rank: 999,
      nickName: '我',
      totalLearned: totalLearned,
      streakDays: streakDays,
      avatar: '👤',
      isMe: true
    }

    // 插入用户到正确位置
    for (let i = 0; i < mockList.length; i++) {
      if (totalLearned >= mockList[i].totalLearned) {
        myRank = i + 1
        mockList.splice(i, 0, userEntry)
        break
      }
    }

    if (!myRank) {
      myRank = mockList.length
      mockList.push(userEntry)
    }

    // 只显示前20名
    const displayList = mockList.slice(0, 20)

    this.setData({
      rankList: displayList,
      myRank: myRank,
      myProgress: totalLearned,
      loading: false
    })
  },

  onBack() {
    wx.navigateBack()
  }
})
