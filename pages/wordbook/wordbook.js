// pages/wordbook/wordbook.js
const app = getApp()

Page({
  data: {
    wordbooks: []
  },

  onLoad() {
    this.loadWordbooks()
  },

  onShow() {
    this.loadWordbooks()
  },

  loadWordbooks() {
    // 直接定义单词书数据（避免 JSON 文件加载问题）
    const wordbooksList = [
      {
        name: '雅思词汇',
        type: 'ielts',
        totalCount: 3427
      },
      {
        name: '托福词汇',
        type: 'toefl',
        totalCount: 4264
      }
    ]

    const wordbooks = wordbooksList.map(book => {
      return {
        ...book,
        icon: this.getIcon(book.type),
        progress: 0
      }
    })

    this.setData({ wordbooks })
  },

  getIcon(type) {
    const icons = {
      'ielts': '📋',
      'toefl': '📝',
      'cet4': '🎓',
      'cet6': '📚',
      'kaoyan': '🎯'
    }
    return icons[type] || '📖'
  },

  onSelectWordbook(e) {
    const type = e.currentTarget.dataset.type
    const book = this.data.wordbooks.find(b => b.type === type)

    app.globalData.selectedWordbookType = type
    app.globalData.selectedWordbookName = book.name

    wx.showModal({
      title: book.name,
      content: `共 ${book.totalCount} 个词汇`,
      confirmText: '开始学习',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({ url: '/pages/learn/learn' })
        }
      }
    })
  }
})
