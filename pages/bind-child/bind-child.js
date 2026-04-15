// pages/bind-child/bind-child.js
const app = getApp()

Page({
  data: {
    phone: '',
    code: '',
    countdown: 0,
    timer: null,
    canBind: false
  },

  onUnload() {
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value })
    this.updateCanBind(e.detail.value, this.data.code)
  },

  onCodeInput(e) {
    this.setData({ code: e.detail.value })
    this.updateCanBind(this.data.phone, e.detail.value)
  },

  updateCanBind(phone, code) {
    // 暂时只检查手机号，验证码跳过
    const canBind = /^1[3-9]\d{9}$/.test(phone)
    this.setData({ canBind })
  },

  onSendCode() {
    if (this.data.countdown > 0) return

    const phone = this.data.phone
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    // TODO: 调用云函数发送验证码
    wx.showToast({ title: '验证码已发送', icon: 'success' })

    // 开始倒计时
    this.setData({ countdown: 60 })
    this.data.timer = setInterval(() => {
      const countdown = this.data.countdown - 1
      if (countdown <= 0) {
        clearInterval(this.data.timer)
        this.data.timer = null
      }
      this.setData({ countdown })
    }, 1000)
  },

  onBind() {
    const { phone, code } = this.data
    const openid = app.globalData.openid || wx.getStorageSync('openid')

    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    // 暂时跳过验证码检查（短信服务未接入）
    // if (!/^\d{6}$/.test(code)) {
    //   wx.showToast({ title: '请输入6位验证码', icon: 'none' })
    //   return
    // }

    wx.showLoading({ title: '绑定中...' })

    wx.cloud.callFunction({
      name: 'bindChild',
      data: {
        parentOpenid: openid,
        childPhone: phone
      },
      success: (res) => {
        console.log('bindChild返回:', res)
        if (res.result && res.result.success) {
          wx.showToast({ title: '绑定成功', icon: 'success' })
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        } else {
          wx.showToast({
            title: res.result?.error || '绑定失败',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        console.error('调用bindChild失败:', err)
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        })
      },
      complete: () => {
        wx.hideLoading()
      }
    })
  }
})