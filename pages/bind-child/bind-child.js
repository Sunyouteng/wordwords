// pages/bind-child/bind-child.js
const app = getApp()

Page({
  data: {
    phone: '',
    canBind: false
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

    // 检查是否已绑定
    const childrenList = wx.getStorageSync('childrenList') || []
    const exists = childrenList.some(c => c.phone === phone)

    if (exists) {
      wx.showToast({ title: '已绑定过该孩子', icon: 'none' })
      return
    }

    // 添加孩子（本地存储）
    const newChild = {
      id: 'child_' + Date.now(),
      name: '孩子' + (childrenList.length + 1),
      phone: phone,
      todayLearned: 0,
      todayReviewed: 0,
      streakDays: 0,
      totalLearned: 0
    }

    childrenList.push(newChild)
    wx.setStorageSync('childrenList', childrenList)

    wx.showToast({ title: '绑定成功', icon: 'success' })
    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  }
})