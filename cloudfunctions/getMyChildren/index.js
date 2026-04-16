// 云函数：获取我的孩子列表
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloudbase-3gb5gddn8b442129'
})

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
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    // 3. 获取每个孩子的学习数据
    const learningStatsCollection = db.collection('learning_stats')
    const usersCollection = db.collection('users')
    const result = []

    for (const child of children) {
      // 查询该孩子的用户信息（获取总学习数据和昵称）
      const userResult = await usersCollection.where({
        openid: child.childOpenid
      }).get()

      const userInfo = userResult.data.length > 0 ? userResult.data[0] : {}

      // 查询该孩子的今日学习数据
      const statsResult = await learningStatsCollection.where({
        openid: child.childOpenid,
        date: todayStr
      }).get()

      const todayStats = statsResult.data.length > 0 ? statsResult.data[0] : {}

      // 计算总进度
      const totalLearned = userInfo.totalLearned || 0
      const progress = Math.round((totalLearned / 3427) * 100)

      result.push({
        openid: child.childOpenid,
        nickName: userInfo.nickName || child.childNickName || '孩子',
        phone: child.childPhone || '',
        todayLearned: todayStats.learnedToday || 0,
        todayReviewed: todayStats.reviewedToday || 0,
        todayDuration: todayStats.duration || 0,
        streakDays: userInfo.streakDays || 0,
        totalLearned: totalLearned,
        progress: progress,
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
