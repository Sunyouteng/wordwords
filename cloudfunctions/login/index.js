// 登录云函数
const cloud = require('wx-server-sdk')
cloud.init({
  env: 'cloudbase-3gb5gddn8b442129'
})

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || event.openid

  if (!openid) {
    return { success: false, error: 'no openid' }
  }

  const db = cloud.database()

  // 如果有 updatePhone 标志，更新用户手机号
  if (event.updatePhone && event.phone) {
    try {
      // 先尝试更新
      const updateRes = await db.collection('users').where({ openid }).update({
        data: {
          phone: event.phone,
          updatedAt: new Date()
        }
      })

      // 如果没有找到用户，先创建用户
      if (updateRes.updated === 0) {
        await db.collection('users').add({
          data: {
            openid: openid,
            phone: event.phone,
            role: 'student',
            nickName: '',
            createdAt: new Date()
          }
        })
      }

      return {
        success: true,
        openid,
        updated: true
      }
    } catch (err) {
      console.error('更新手机号失败:', err)
      return {
        success: false,
        error: err.message
      }
    }
  }

  // 普通登录 - 创建或获取用户
  try {
    const res = await db.collection('users').where({ openid: openid }).get()

    if (res.data.length === 0) {
      // 创建新用户
      await db.collection('users').add({
        data: {
          openid: openid,
          role: 'student',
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
  } catch (err) {
    console.error('login error:', err)
    return {
      success: false,
      error: err.message
    }
  }
}
