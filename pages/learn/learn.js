// pages/learn/learn.js
const app = getApp()
const spacedRepetition = require('../../utils/spaced-repetition.js')
const ieltsData = require('../../utils/data/ielts-words.js')

Page({
  data: {
    currentDate: '',
    weekday: '',
    newWordsCount: 0,
    reviewWordsCount: 0,
    totalTasks: 0,
    hasNewWords: false,
    hasReviewWords: false,
    progress: 0,
    learnedCount: 0,
    totalCount: 0,
    remainingCount: 0,
    showWordModal: false,
    showAnswer: false,
    currentWord: {},
    currentIndex: 0,
    totalWords: 0,
    currentMode: '',
    wordList: []
  },

  onLoad() {
    this.initDate()
  },

  onShow() {
    this.loadTasksFromLocal('ielts')
  },

  initDate() {
    const now = new Date()
    const month = now.getMonth() + 1
    const day = now.getDate()
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekday = weekdays[now.getDay()]

    this.setData({
      currentDate: `${month}月${day}日`,
      weekday: weekday
    })
  },

  loadTasks() {
    this.loadTasksFromLocal('ielts')
  },

  loadTasksFromLocal(selectedType) {
    const localDataMap = {
      'ielts': ieltsData,
      'toefl': ieltsData
    }

    const localData = localDataMap[selectedType] || localDataMap['ielts']

    try {
      const totalCount = localData.words ? localData.words.length : 0
      const learnedCount = 0
      const newWordsCount = Math.min(10, totalCount - learnedCount)

      this.setData({
        newWordsCount,
        reviewWordsCount: 0,
        totalTasks: newWordsCount,
        hasNewWords: newWordsCount > 0,
        hasReviewWords: false,
        totalCount,
        learnedCount,
        remainingCount: totalCount - learnedCount,
        progress: spacedRepetition.calculateProgress(learnedCount, totalCount)
      })
    } catch (e) {
      console.error('加载本地数据失败:', e)
      this.setData({
        newWordsCount: 0,
        totalCount: 0,
        totalTasks: 0,
        hasNewWords: false,
        hasReviewWords: false
      })
    }
  },

  onLearnNew() {
    if (!this.data.hasNewWords) return
    this.loadWordsFromLocal('ielts')
  },

  loadWordsFromLocal(selectedType) {
    const localDataMap = {
      'ielts': ieltsData,
      'toefl': ieltsData
    }

    const localData = localDataMap[selectedType] || localDataMap['ielts']

    try {
      if (localData.words && localData.words.length > 0) {
        const words = localData.words.slice(0, 10).map(w => ({
          word: w.word,
          phonetic: w.phonetic || '',
          meaning: w.meaning || '',
          example: w.example || '',
          level: 0
        }))
        this.startLearning(words, 'new')
      } else {
        wx.showToast({ title: '暂无单词', icon: 'none' })
      }
    } catch (e) {
      console.error('加载本地单词失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  onReview() {
    wx.showToast({ title: '暂无待复习单词', icon: 'none' })
  },

  startLearning(words, mode) {
    if (words.length === 0) {
      wx.showToast({ title: '没有可学习的单词', icon: 'none' })
      return
    }

    this.setData({
      showWordModal: true,
      showAnswer: false,
      wordList: words,
      currentIndex: 0,
      totalWords: words.length,
      currentMode: mode,
      currentWord: words[0]
    })
  },

  onCloseWordModal() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出学习吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ showWordModal: false })
        }
      }
    })
  },

  onShowAnswer() {
    this.setData({ showAnswer: true })
  },

  onMarkFail() {
    this.processWord('again')
  },

  onMarkPass() {
    this.processWord('good')
  },

  processWord(status) {
    const { currentIndex, wordList, currentMode, currentWord } = this.data

    const result = spacedRepetition.getNextReview(currentWord.level || 0, status)

    console.log('学习记录:', {
      word: currentWord.word,
      status,
      nextReviewDate: result.nextReviewDate,
      newLevel: result.newLevel,
      mode: currentMode
    })

    if (currentIndex + 1 < wordList.length) {
      this.setData({
        currentIndex: currentIndex + 1,
        currentWord: wordList[currentIndex + 1],
        showAnswer: false
      })
    } else {
      this.setData({ showWordModal: false })
      wx.showToast({
        title: currentMode === 'new' ? '新单词学习完成' : '复习完成',
        icon: 'success'
      })
      this.loadTasks()
    }
  }
})
