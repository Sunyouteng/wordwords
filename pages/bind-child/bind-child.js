// pages/bind-child/bind-child.js
const app = getApp()

Page({
  data: {
    phone: '',
    canBind: false,
    binding: false
  },

  onPhoneInput(e) {
    const phone = e.detail.value
    const canBind = /^1[3-9]\d{9}$/.test(phone)
    this.setData({ phone, canBind })
  },

  onBind() {
    const { phone } = this.data

    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    if (this.data.binding) return
    this.setData({ binding: true })

    const parentOpenid = app.globalData.openid || wx.getStorageSync('openid')

    wx.cloud.callFunction({
      name: 'bindChild',
      data: {
        parentOpenid: parentOpenid,
        childPhone: phone
      },
      success: res => {
        if (res.result && res.result.success) {
          wx.showToast({ title: '绑定成功', icon: 'success' })
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        } else {
          wx.showToast({ title: res.result?.error || '绑定失败', icon: 'none' })
          this.setData({ binding: false })
        }
      },
      fail: err => {
        console.error('绑定失败:', err)
        wx.showToast({ title: '网络错误，请重试', icon: 'none' })
        this.setData({ binding: false })
      }
    })
  }
})
