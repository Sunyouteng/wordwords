// 云函数：保存学生学习数据
const cloud = require('wx-server-sdk')
cloud.init({
  env: 'cloudbase-3gb5gddn8b442129'
})

exports.main = async (event, context) => {
  const { openid, totalLearned, streakDays, todayLearned, todayReviewed, todayDuration } = event

  if (!openid) {
    return { success: false, error: '缺少 openid' }
  }

  try {
    const db = cloud.database()
    const today = new Date()
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    // 更新用户表中的总学习数据
    const usersCollection = db.collection('users')
    await usersCollection.where({ openid }).update({
      data: {
        totalLearned: totalLearned || 0,
        streakDays: streakDays || 0,
        updatedAt: new Date()
      }
    })

    // 保存或更新今日学习统计
    const statsCollection = db.collection('learning_stats')
    const existingStats = await statsCollection.where({
      openid: openid,
      date: todayStr
    }).get()

    if (existingStats.data.length > 0) {
      // 更新今日统计（累加时长）
      await statsCollection.doc(existingStats.data[0]._id).update({
        data: {
          learnedToday: todayLearned || 0,
          reviewedToday: todayReviewed || 0,
          duration: todayDuration || 0,
          updatedAt: new Date()
        }
      })
    } else {
      // 创建今日统计
      await statsCollection.add({
        data: {
          openid: openid,
          date: todayStr,
          learnedToday: todayLearned || 0,
          reviewedToday: todayReviewed || 0,
          duration: todayDuration || 0,
          createdAt: new Date()
        }
      })
    }

    return {
      success: true,
      date: todayStr
    }
  } catch (err) {
    console.error('saveLearningStats error:', err)
    return {
      success: false,
      error: err.message
    }
  }
}
