// app.js
App({
  globalData: {
    userInfo: null,
    role: null, // 'student' or 'parent'
    isLoggedIn: false
  },

  onLaunch() {
    // 初始化云开发（暂时禁用）
    // wx.cloud.init({
    //   env: 'cloudbase-3gb5gddn8b442129',
    //   traceUser: true
    // })

    // 检查本地存储的登录状态
    const isLoggedIn = wx.getStorageSync('isLoggedIn');
    const role = wx.getStorageSync('role');
    const userInfo = wx.getStorageSync('userInfo');

    if (isLoggedIn) {
      this.globalData.isLoggedIn = true;
      this.globalData.role = role;
      this.globalData.userInfo = userInfo;
    }
  },

  // 登录方法
  doLogin(callback) {
    // 先获取微信登录凭证
    wx.login({
      success: (loginRes) => {
        if (loginRes.code) {
          // 获取用户信息
          wx.getUserProfile({
            desc: '用于完善用户资料',
            success: (profileRes) => {
              const userInfo = profileRes.userInfo;
              // 保存登录状态
              this.globalData.isLoggedIn = true;
              this.globalData.userInfo = userInfo;
              wx.setStorageSync('isLoggedIn', true);
              wx.setStorageSync('userInfo', userInfo);
              if (callback) callback({ success: true, userInfo });
            },
            fail: () => {
              // 用户拒绝授权，仍可登录（无头像昵称）
              const userInfo = { nickName: '未授权用户', avatarUrl: '' };
              this.globalData.isLoggedIn = true;
              this.globalData.userInfo = userInfo;
              wx.setStorageSync('isLoggedIn', true);
              wx.setStorageSync('userInfo', userInfo);
              if (callback) callback({ success: true, userInfo });
            }
          });
        } else {
          if (callback) callback({ success: false, error: '获取登录凭证失败' });
        }
      },
      fail: () => {
        if (callback) callback({ success: false, error: '登录失败' });
      }
    });
  },

  // 选择角色
  selectRole(role, callback) {
    if (role !== 'student' && role !== 'parent') {
      if (callback) callback({ success: false, error: '无效的角色' });
      return;
    }
    this.globalData.role = role;
    wx.setStorageSync('role', role);
    if (callback) callback({ success: true });
  },

  // 登出
  logout(callback) {
    this.globalData.isLoggedIn = false;
    this.globalData.role = null;
    this.globalData.userInfo = null;
    wx.removeStorageSync('isLoggedIn');
    wx.removeStorageSync('role');
    wx.removeStorageSync('userInfo');
    if (callback) callback({ success: true });
  }
})
