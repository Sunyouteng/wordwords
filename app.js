// app.js
App({
  globalData: {
    userInfo: null,
    openid: null,
    role: null, // 'student' or 'parent'
    isLoggedIn: false
  },

  onLaunch() {
    // 初始化云开发
    try {
      wx.cloud.init({
        env: 'cloudbase-3gb5gddn8b442129',
        traceUser: true
      })
      console.log('云开发初始化成功')
    } catch (e) {
      console.error('云开发初始化失败:', e)
    }

    // 检查本地存储的登录状态
    const isLoggedIn = wx.getStorageSync('isLoggedIn')
    const role = wx.getStorageSync('role')
    const userInfo = wx.getStorageSync('userInfo')
    const openid = wx.getStorageSync('openid')

    if (isLoggedIn) {
      this.globalData.isLoggedIn = true
      this.globalData.role = role
      this.globalData.userInfo = userInfo
      this.globalData.openid = openid
    }
  },

  // 登录方法 - 获取 openid
  doLogin(callback) {
    wx.login({
      success: (loginRes) => {
        if (loginRes.code) {
          // 调用云函数获取 openid
          wx.cloud.callFunction({
            name: 'login',
            data: { code: loginRes.code },
            success: (res) => {
              console.log('login云函数返回:', res)
              if (res.result && res.result.openid) {
                this.globalData.openid = res.result.openid
                wx.setStorageSync('openid', res.result.openid)
              }
              // 获取用户信息
              wx.getUserProfile({
                desc: '用于完善用户资料',
                success: (profileRes) => {
                  const userInfo = profileRes.userInfo
                  this.globalData.userInfo = userInfo
                  this.globalData.isLoggedIn = true
                  wx.setStorageSync('isLoggedIn', true)
                  wx.setStorageSync('userInfo', userInfo)
                  if (callback) callback({ success: true, userInfo })
                },
                fail: () => {
                  const userInfo = { nickName: '未授权用户', avatarUrl: '' }
                  this.globalData.userInfo = userInfo
                  this.globalData.isLoggedIn = true
                  wx.setStorageSync('isLoggedIn', true)
                  wx.setStorageSync('userInfo', userInfo)
                  if (callback) callback({ success: true, userInfo })
                }
              })
            },
            fail: (err) => {
              console.error('login云函数失败:', err)
              if (callback) callback({ success: false, error: '获取用户身份失败' })
            }
          })
        } else {
          if (callback) callback({ success: false, error: '获取登录凭证失败' })
        }
      },
      fail: () => {
        if (callback) callback({ success: false, error: '登录失败' })
      }
    })
  },

  // 选择角色
  selectRole(role, callback) {
    if (role !== 'student' && role !== 'parent') {
      if (callback) callback({ success: false, error: '无效的角色' })
      return
    }
    this.globalData.role = role
    wx.setStorageSync('role', role)
    if (callback) callback({ success: true })
  },

  // 登出
  logout(callback) {
    this.globalData.isLoggedIn = false
    this.globalData.role = null
    this.globalData.userInfo = null
    this.globalData.openid = null
    wx.removeStorageSync('isLoggedIn')
    wx.removeStorageSync('role')
    wx.removeStorageSync('userInfo')
    wx.removeStorageSync('openid')
    if (callback) callback({ success: true })
  }
})
