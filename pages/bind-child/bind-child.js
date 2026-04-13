// pages/bind-child/bind-child.js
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
    const canBind = /^1[3-9]\d{9}$/.test(phone) && /^\d{6}$/.test(code)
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

    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    if (!/^\d{6}$/.test(code)) {
      wx.showToast({ title: '请输入6位验证码', icon: 'none' })
      return
    }

    // TODO: 调用云函数验证验证码并绑定
    // 模拟绑定成功
    const childrenList = wx.getStorageSync('childrenList') || []
    const newChild = {
      id: Date.now().toString(),
      name: '孩子' + (childrenList.length + 1),
      phone: phone,
      todayWords: 0,
      streakDays: 0
    }
    childrenList.push(newChild)
    wx.setStorageSync('childrenList', childrenList)

    wx.showToast({ title: '绑定成功', icon: 'success' })
    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  }
})
