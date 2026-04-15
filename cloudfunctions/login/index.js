// 云函数：登录获取 openid
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.env.GLOBAL
})

// 云函数入口函数
exports.main = async (event, context) => {
  const { code } = event

  try {
    // 调用微信接口获取 openid
    const loginResult = await cloud.getOpenData({
      request: context
    })

    // 获取 openid
    const openid = loginResult.openid

    if (!openid) {
      return { success: false, error: '获取openid失败' }
    }

    // 确保用户在 users 集合中存在
    const db = cloud.database()
    const usersCollection = db.collection('users')

    // 查询用户是否已存在
    const userResult = await usersCollection.where({
      openid: openid
    }).get()

    if (userResult.data.length === 0) {
      // 新用户，创建记录
      await usersCollection.add({
        data: {
          openid: openid,
          role: 'student', // 默认学生角色
          nickName: '',
          phone: '',
          createdAt: new Date()
        }
      })
    }

    return {
      success: true,
      openid: openid
    }
  } catch (e) {
    console.error('login云函数错误:', e)
    return {
      success: false,
      error: e.message || '服务器错误'
    }
  }
}