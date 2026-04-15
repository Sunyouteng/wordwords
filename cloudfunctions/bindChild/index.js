// 云函数：绑定孩子
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloudbase-3gb5gddn8b442129'
})

// 云函数入口函数
exports.main = async (event, context) => {
  const { parentOpenid, childPhone } = event

  if (!parentOpenid || !childPhone) {
    return { success: false, error: '参数不完整' }
  }

  try {
    const db = cloud.database()

    // 1. 根据手机号查找孩子用户
    const usersCollection = db.collection('users')
    const childResult = await usersCollection.where({
      phone: childPhone
    }).get()

    if (childResult.data.length === 0) {
      return { success: false, error: '未找到该手机号的用户，请确认孩子已注册' }
    }

    const childUser = childResult.data[0]

    // 2. 检查是否已经是亲子关系
    const relationsCollection = db.collection('parent_child_relations')
    const existingRelation = await relationsCollection.where({
      parentOpenid: parentOpenid,
      childOpenid: childUser.openid
    }).get()

    if (existingRelation.data.length > 0) {
      return { success: false, error: '已经绑定过该孩子' }
    }

    // 3. 创建亲子关系
    await relationsCollection.add({
      data: {
        parentOpenid: parentOpenid,
        childOpenid: childUser.openid,
        childNickName: childUser.nickName || '孩子',
        childPhone: childPhone,
        createdAt: new Date()
      }
    })

    return {
      success: true,
      child: {
        openid: childUser.openid,
        nickName: childUser.nickName || '孩子',
        phone: childPhone
      }
    }
  } catch (e) {
    console.error('bindChild云函数错误:', e)
    return {
      success: false,
      error: e.message || '服务器错误'
    }
  }
}