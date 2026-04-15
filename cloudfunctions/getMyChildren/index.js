// 云函数：获取我的孩子列表
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloudbase-3gb5gddn8b442129'
})

// 云函数入口函数
exports.main = async (event, context) => {
  const { parentOpenid } = event

  if (!parentOpenid) {
    return { success: false, error: '参数不完整' }
  }

  try {
    const db = cloud.database()

    // 1. 获取所有绑定关系
    const relationsCollection = db.collection('parent_child_relations')
    const relationsResult = await relationsCollection.where({
      parentOpenid: parentOpenid
    }).get()

    const children = relationsResult.data

    if (children.length === 0) {
      return { success: true, children: [] }
    }

    // 2. 获取今天的日期字符串
    const today = new Date()
    const todayStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`

    // 3. 获取每个孩子的今日学习数据
    const learningStatsCollection = db.collection('learning_stats')
    const result = []

    for (const child of children) {
      // 查询该孩子的今日学习数据
      const statsResult = await learningStatsCollection.where({
        openid: child.childOpenid,
        date: todayStr
      }).get()

      const todayStats = statsResult.data.length > 0 ? statsResult.data[0] : {
        learnedToday: 0,
        reviewedToday: 0,
        streakDays: 0
      }

      result.push({
        openid: child.childOpenid,
        nickName: child.childNickName || '孩子',
        phone: child.childPhone || '',
        todayLearned: todayStats.learnedToday || 0,
        todayReviewed: todayStats.reviewedToday || 0,
        streakDays: todayStats.streakDays || 0,
        createdAt: child.createdAt
      })
    }

    return {
      success: true,
      children: result
    }
  } catch (e) {
    console.error('getMyChildren云函数错误:', e)
    return {
      success: false,
      error: e.message || '服务器错误'
    }
  }
}