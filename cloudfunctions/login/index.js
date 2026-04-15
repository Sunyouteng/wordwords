// 简化版登录云函数
const cloud = require('wx-server-sdk')
cloud.init({
  env: 'cloudbase-3gb5gddn8b442129'
})

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  return {
    success: true,
    openid: wxContext.OPENID || 'test_openid'
  }
}
