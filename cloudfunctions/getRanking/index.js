// 云函数：获取学习排名
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloudbase-3gb5gddn8b442129'
})

exports.main = async (event, context) => {
  const { openid } = event

  try {
    const db = cloud.database()
    const MAX_LIMIT = 100

    // 获取所有用户的学习数据
    const countResult = await db.collection('users').count()
    const total = countResult.total

    // 分批获取所有用户
    const batchTimes = Math.ceil(total / MAX_LIMIT)
    const tasks = []

    for (let i = 0; i < batchTimes; i++) {
      const promise = db.collection('users')
        .orderBy('totalLearned', 'desc')
        .skip(i * MAX_LIMIT)
        .limit(MAX_LIMIT)
        .get()
      tasks.push(promise)
    }

    const batchResults = await Promise.all(tasks)
    let allUsers = []

    batchResults.forEach(batch => {
      allUsers = allUsers.concat(batch.data)
    })

    // 构建排名列表
    const rankList = allUsers.slice(0, 50).map((user, index) => ({
      rank: index + 1,
      openid: user.openid,
      nickName: user.nickName || '用户' + (index + 1),
      totalLearned: user.totalLearned || 0,
      streakDays: user.streakDays || 0
    }))

    // 查找当前用户排名
    let myRank = null
    if (openid) {
      const myIndex = allUsers.findIndex(u => u.openid === openid)
      if (myIndex >= 0) {
        myRank = myIndex + 1
      }
    }

    return {
      success: true,
      list: rankList,
      myRank: myRank
    }
  } catch (err) {
    console.error('getRanking error:', err)
    return {
      success: false,
      error: err.message
    }
  }
}
