// pages/index/index.js
const app = getApp()
const spacedRepetition = require('../../utils/spaced-repetition.js')
const ieltsData = require('../../utils/data/ielts-words.js')

Page({
  data: {
    currentDate: '',
    // 计划相关
    hasPlan: false,
    selectedWordbookName: '',
    selectedWordbookType: 'ielts',
    selectedDays: 30,
    planTodayNew: 0,
    planTodayReview: 0,
    // 今日进度
    learnedToday: 0,
    reviewedToday: 0,
    // 统计
    streakDays: 0,
    totalLearned: 0,
    progress: 0,
    // 弹窗相关
    showWordModal: false,
    showAnswer: false,
    showSetupModal: false,
    showCelebration: false,
    celebrationEmoji: '🎉',
    currentWord: {},
    currentIndex: 0,
    totalWords: 0,
    currentMode: '',
    wordList: [],
    isFavorited: false,
    // 记录不确定的单词，用于稍后重复
    uncertainWords: [],
    uncertainIndex: 0,
    // 设置预览
    previewDailyNew: 0,
    // 手机号
    phone: '',
    hasPhone: false
  },

  onLoad() {
    this.initDate()
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  initDate() {
    const now = new Date()
    const month = now.getMonth() + 1
    const day = now.getDate()
    this.setData({ currentDate: `${month}月${day}日` })
  },

  loadData() {
    const hasPlan = wx.getStorageSync('hasPlan') || false
    const selectedWordbookType = app.globalData.selectedWordbookType || wx.getStorageSync('selectedWordbookType') || ''
    const selectedWordbookName = app.globalData.selectedWordbookName || wx.getStorageSync('selectedWordbookName') || ''

    const todayStr = this.getTodayString()
    const todayStats = wx.getStorageSync('todayStats') || { learned: 0, reviewed: 0, date: '' }

    let learnedToday = 0
    let reviewedToday = 0
    if (todayStats.date === todayStr) {
      learnedToday = todayStats.learned
      reviewedToday = todayStats.reviewed
    }

    const streakDays = wx.getStorageSync('streakDays') || 0
    const totalLearned = wx.getStorageSync('totalLearned') || 0
    const progress = Math.round((totalLearned / 3427) * 100) || 0

    // 计算今日实际到期的复习单词数
    const reviewQueue = wx.getStorageSync('reviewQueue') || []
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dueReviewCount = reviewQueue.filter(item => {
      if (!item.nextReviewDate) return false
      const reviewDate = new Date(item.nextReviewDate)
      reviewDate.setHours(0, 0, 0, 0)
      return reviewDate <= today
    }).length

    const plan = wx.getStorageSync('learningPlan') || { dailyNewWords: 10 }
    const planTodayNew = plan.dailyNewWords || 10
    // 今日实际到期的复习单词数（第一天新学则为0）
    const planTodayReview = dueReviewCount

    this.setData({
      hasPlan,
      hasPhone: wx.getStorageSync('hasPhone') || false,
      selectedWordbookType,
      selectedWordbookName,
      learnedToday,
      reviewedToday,
      streakDays,
      totalLearned,
      progress,
      planTodayNew,
      planTodayReview,
      showSetupModal: !hasPlan
    })

    if (hasPlan) {
      this.updatePreview()
    }
  },

  getTodayString() {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  },

  updateTodayStats(learned, reviewed) {
    const todayStr = this.getTodayString()
    wx.setStorageSync('todayStats', {
      date: todayStr,
      learned: learned,
      reviewed: reviewed
    })
  },

  // 增量更新今日统计（中途退出时调用）
  incrementTodayStats(learnedDelta, reviewedDelta) {
    const todayStr = this.getTodayString()
    const todayStats = wx.getStorageSync('todayStats') || { learned: 0, reviewed: 0, date: '' }

    let learned = todayStats.learned || 0
    let reviewed = todayStats.reviewed || 0

    if (todayStats.date === todayStr) {
      learned += learnedDelta
      reviewed += reviewedDelta
    } else {
      // 日期变了，重置统计
      learned = learnedDelta
      reviewed = reviewedDelta
    }

    wx.setStorageSync('todayStats', {
      date: todayStr,
      learned: learned,
      reviewed: reviewed
    })

    // 更新页面显示
    this.setData({
      learnedToday: learned,
      reviewedToday: reviewed
    })
  },

  updatePreview() {
    const { selectedWordbookType, selectedDays } = this.data
    const totalCount = selectedWordbookType === 'toefl' ? 4264 : 3427
    const dailyNew = Math.ceil(totalCount / selectedDays)

    this.setData({
      previewDailyNew: dailyNew
    })
  },

  // 设置相关
  onSetupPlan() {
    this.setData({ showSetupModal: true })
  },

  onSelectBook(e) {
    const type = e.currentTarget.dataset.type
    const name = type === 'ielts' ? '雅思词汇' : '托福词汇'
    this.setData({
      selectedBookType: type,
      selectedWordbookName: name
    })
    this.updatePreview()
  },

  onDecreaseDays() {
    if (this.data.selectedDays > 7) {
      this.setData({ selectedDays: this.data.selectedDays - 7 })
      this.updatePreview()
    }
  },

  onIncreaseDays() {
    if (this.data.selectedDays < 365) {
      this.setData({ selectedDays: this.data.selectedDays + 7 })
      this.updatePreview()
    }
  },

  onDaysInput(e) {
    const days = parseInt(e.detail.value) || 30
    this.setData({ selectedDays: Math.max(7, Math.min(365, days)) })
    this.updatePreview()
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value })
  },

  onConfirmSetup() {
    const { selectedWordbookType, selectedWordbookName, selectedDays, previewDailyNew, phone, hasPhone } = this.data

    // 验证手机号（首次必须输入）
    if (!hasPhone && !phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    wx.setStorageSync('hasPlan', true)
    wx.setStorageSync('selectedWordbookType', selectedWordbookType)
    wx.setStorageSync('selectedWordbookName', selectedWordbookName)
    wx.setStorageSync('selectedDays', selectedDays)
    wx.setStorageSync('learningPlan', {
      dailyNewWords: previewDailyNew
    })
    // 保存手机号状态
    if (phone) {
      wx.setStorageSync('hasPhone', true)
      this.setData({ hasPhone: true })
    }

    // 保存手机号到云端
    if (phone) {
      const openid = app.globalData.openid || wx.getStorageSync('openid')
      wx.cloud.callFunction({
        name: 'login',
        data: { openid, phone, updatePhone: true },
        success: res => {
        },
        fail: err => {
          console.error('手机号保存失败', err)
        }
      })
    }

    app.globalData.selectedWordbookType = selectedWordbookType
    app.globalData.selectedWordbookName = selectedWordbookName

    this.setData({
      hasPlan: true,
      selectedWordbookType,
      selectedWordbookName,
      planTodayNew: previewDailyNew,
      showSetupModal: false
    })

    // 刷新首页数据
    this.loadData()

    wx.showToast({ title: '计划设置成功', icon: 'success' })
  },

  onShowRanking() {
    wx.navigateTo({ url: '/pages/rank/rank' })
  },

  onLearnNew() {
    if (!this.data.hasPlan) {
      this.onSetupPlan()
      return
    }

    // 计算还需要学习多少个新单词
    const remainingNew = this.data.planTodayNew - this.data.learnedToday
    if (remainingNew <= 0) {
      wx.showToast({ title: '今日新词已完成', icon: 'none' })
      return
    }

    // 获取剩余的新单词
    const learnedCount = wx.getStorageSync('totalLearned') || 0
    const words = ieltsData.words.slice(learnedCount, learnedCount + remainingNew).map(w => ({
      word: w.word,
      phonetic: w.phonetic || '',
      meaning: w.meaning || '',
      example: w.example || '',
      level: 0
    }))

    this.startLearning(words, 'new')
  },

  onReview() {
    if (!this.data.hasPlan) {
      this.onSetupPlan()
      return
    }

    const reviewQueue = wx.getStorageSync('reviewQueue') || []
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const dueWords = reviewQueue.filter(item => {
      if (!item.nextReviewDate) return false
      const reviewDate = new Date(item.nextReviewDate)
      reviewDate.setHours(0, 0, 0, 0)
      return reviewDate <= today
    })

    if (dueWords.length === 0) {
      wx.showToast({ title: '暂无待复习单词', icon: 'none' })
      return
    }

    const words = dueWords.slice(0, this.data.planTodayReview).map(w => ({
      word: w.word,
      phonetic: w.phonetic || '',
      meaning: w.meaning || '',
      example: w.example || '',
      level: w.level || 0
    }))

    this.startLearning(words, 'review')
  },

  startLearning(words, mode) {
    if (words.length === 0) {
      wx.showToast({ title: '没有可学习的单词', icon: 'none' })
      return
    }

    const favorites = wx.getStorageSync('favorites') || []
    const isFavorited = favorites.some(f => f.word === words[0].word)

    // 记录学习开始时间
    const studyStartTime = Date.now()

    this.setData({
      showWordModal: true,
      showAnswer: false,
      showCelebration: false,
      wordList: words,
      currentIndex: 0,
      totalWords: words.length,
      currentMode: mode,
      currentWord: words[0],
      studyStartTime: studyStartTime,
      isFavorited,
      uncertainWords: [],
      uncertainIndex: 0
    })
  },

  onCloseWordModal() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出学习吗？',
      success: (res) => {
        if (res.confirm) {
          // 退出前保存当前学习时长（如果还没有保存过）
          const { studyStartTime, totalLearned, streakDays, learnedToday, reviewedToday } = this.data
          if (studyStartTime && Date.now() - studyStartTime > 5000) { // 至少学习5秒才保存
            const currentDuration = Math.round((Date.now() - studyStartTime) / 1000)
            this.saveStudyRecord(currentDuration, 1, 'new')
            const totalDuration = this.calculateTodayDuration()
            this.syncLearningStatsToCloud(totalLearned, streakDays, learnedToday, reviewedToday, totalDuration)
          }
          this.setData({ showWordModal: false })
        }
      }
    })
  },

  // 太熟了 - 认识这个单词，下次复习间隔加长
  onMarkTooEasy() {
    const { currentMode, currentWord, totalLearned } = this.data

    if (currentMode === 'review') {
      // 在不确定单词复习模式
      this.finishCurrentUncertainWord()
    } else {
      // 正常学习模式 - 增量更新统计和总进度
      this.incrementTodayStats(1, 0)
      // 更新 totalLearned 并保存
      const newTotalLearned = totalLearned + 1
      wx.setStorageSync('totalLearned', newTotalLearned)
      this.setData({ totalLearned: newTotalLearned })
      // 添加到复习队列
      this.addToReviewQueue(currentWord, 'good')
      // 计算当前会话时长并同步
      const currentDuration = this.data.studyStartTime ? Math.round((Date.now() - this.data.studyStartTime) / 1000) : 0
      const totalDuration = this.calculateTodayDuration() + currentDuration
      // 保存当前会话到本地
      this.saveStudyRecord(currentDuration, 1, 'new')
      // 重置开始时间
      this.setData({ studyStartTime: Date.now() })
      // 同步到云端
      this.syncLearningStatsToCloud(newTotalLearned, this.data.streakDays, this.data.learnedToday, this.data.reviewedToday, totalDuration)
      this.goToNextWord()
    }
  },

  // 完成当前不确定单词的复习
  finishCurrentUncertainWord() {
    const { uncertainWords, currentWord, currentMode } = this.data

    // 将当前不确定单词加入复习队列（下次复习间隔保持当前等级）
    if (currentWord && currentWord.word) {
      this.addToReviewQueue(currentWord, 'good')
      // 只有在纯复习模式下才增量更新（学习模式下已在onNextWord中更新）
    }

    if (uncertainWords.length > 0) {
      // 还有更多不确定单词
      this.startUncertainReview()
    } else {
      // 所有单词都复习完了
      this.finishLearning()
    }
  },

  // 不太确定 - 显示答案，然后显示"下一个"按钮等待用户点击
  onMarkNotSure() {
    const { currentWord, uncertainWords, currentIndex, wordList, currentMode } = this.data

    const favorites = wx.getStorageSync('favorites') || []
    const isFavorited = favorites.some(f => f.word === currentWord.word)

    // 显示答案
    this.setData({
      showAnswer: true,
      isFavorited: isFavorited,
      uncertainWords: [...uncertainWords, { ...currentWord, originalIndex: currentIndex }]
    })
  },

  // 添加单词到复习队列
  addToReviewQueue(word, status) {
    if (!word || !word.word) return

    const reviewQueue = wx.getStorageSync('reviewQueue') || []
    const existingIndex = reviewQueue.findIndex(item => item.word === word.word)

    // 计算下一个复习日期
    const level = status === 'good' ? Math.min((word.level || 0) + 1, 5) : 0
    const intervals = [1, 2, 4, 7, 14, 30]
    const nextReviewDate = new Date()
    nextReviewDate.setDate(nextReviewDate.getDate() + intervals[level])

    const wordData = {
      word: word.word,
      phonetic: word.phonetic || '',
      meaning: word.meaning || '',
      example: word.example || '',
      level: level,
      nextReviewDate: nextReviewDate.toISOString().split('T')[0],
      learnedDate: word.learnedDate || new Date().toISOString().split('T')[0]
    }

    if (existingIndex >= 0) {
      // 更新已存在的单词
      reviewQueue[existingIndex] = wordData
    } else {
      // 添加新单词
      reviewQueue.push(wordData)
    }

    wx.setStorageSync('reviewQueue', reviewQueue)
  },

  // 继续复习不确定单词
  continueUncertainReview() {
    const { uncertainWords } = this.data

    if (uncertainWords.length > 0) {
      this.startUncertainReview()
    } else {
      this.finishLearning()
    }
  },

  // 点击"下一个"按钮，继续下一个单词
  onNextWord() {
    const { currentIndex, wordList, currentMode } = this.data
    const nextIndex = currentIndex + 1

    // 统计已浏览的单词（不管是新学还是复习）
    if (currentMode === 'new') {
      this.incrementTodayStats(1, 0)
    } else {
      this.incrementTodayStats(0, 1)
    }

    // 计算当前会话时长并保存
    const currentDuration = this.data.studyStartTime ? Math.round((Date.now() - this.data.studyStartTime) / 1000) : 0
    this.saveStudyRecord(currentDuration, 1, currentMode)
    // 重置开始时间
    this.setData({ studyStartTime: Date.now() })

    // 同步到云端（使用更新后的值）
    const { totalLearned, learnedToday, reviewedToday, streakDays } = this.data
    const totalDuration = this.calculateTodayDuration()
    this.syncLearningStatsToCloud(totalLearned, streakDays, learnedToday, reviewedToday, totalDuration)

    if (nextIndex < wordList.length) {
      const nextWord = wordList[nextIndex]
      const favorites = wx.getStorageSync('favorites') || []
      const isFavorited = favorites.some(f => f.word === nextWord.word)

      this.setData({
        currentIndex: nextIndex,
        currentWord: nextWord,
        showAnswer: false,
        isFavorited
      })
    } else {
      // 所有正常单词都浏览完了
      this.finishFirstPass()
    }
  },

  // 收藏/取消收藏
  onToggleFavorite() {
    const { currentWord, isFavorited } = this.data
    if (!currentWord.word) return

    let favorites = wx.getStorageSync('favorites') || []

    if (isFavorited) {
      favorites = favorites.filter(f => f.word !== currentWord.word)
      this.setData({ isFavorited: false })
      wx.showToast({ title: '已取消收藏', icon: 'none' })
    } else {
      favorites.push({
        word: currentWord.word,
        phonetic: currentWord.phonetic,
        meaning: currentWord.meaning,
        example: currentWord.example,
        collectedAt: Date.now()
      })
      this.setData({ isFavorited: true })
      wx.showToast({ title: '已添加到收藏', icon: 'success' })
    }

    wx.setStorageSync('favorites', favorites)
  },

  goToNextWord() {
    const { currentIndex, wordList, currentMode } = this.data

    if (currentMode === 'review') {
      // 在不确定单词复习模式
      this.finishCurrentUncertainWord()
      return
    }

    // 太熟了不加入复习队列，直接进入下一个
    const nextIndex = currentIndex + 1
    if (nextIndex < wordList.length) {
      const nextWord = wordList[nextIndex]
      const favorites = wx.getStorageSync('favorites') || []
      const isFavorited = favorites.some(f => f.word === nextWord.word)

      this.setData({
        currentIndex: nextIndex,
        currentWord: nextWord,
        showAnswer: false,
        isFavorited
      })
    } else {
      // 所有正常单词都浏览完了
      this.finishFirstPass()
    }
  },

  // 第一遍浏览完成，检查是否有不确定的单词需要复习
  finishFirstPass() {
    const { uncertainWords } = this.data

    if (uncertainWords.length > 0) {
      // 开始复习不确定的单词
      this.startUncertainReview()
    } else {
      // 学习完成
      this.finishLearning()
    }
  },

  // 开始复习不确定的单词
  startUncertainReview() {
    const { uncertainWords } = this.data
    const word = uncertainWords[0]
    const favorites = wx.getStorageSync('favorites') || []
    const isFavorited = favorites.some(f => f.word === word.word)

    this.setData({
      currentWord: word,
      showAnswer: false,
      isFavorited,
      uncertainWords: uncertainWords.slice(1),
      currentMode: 'review'
    })
  },

  // 完成学习
  finishLearning() {
    const { wordList, currentMode, studyStartTime } = this.data

    // 计算学习时长
    const studyEndTime = Date.now()
    const duration = Math.round((studyEndTime - studyStartTime) / 1000) // 秒

    let { learnedToday, reviewedToday, totalLearned, streakDays } = this.data
    if (currentMode === 'new') {
      learnedToday += wordList.length
      totalLearned += wordList.length
    } else {
      reviewedToday += wordList.length
    }

    // 保存学习时长记录
    this.saveStudyRecord(duration, wordList.length, currentMode)

    this.setData({ learnedToday, reviewedToday, totalLearned })
    this.updateTodayStats(learnedToday, reviewedToday)
    wx.setStorageSync('totalLearned', totalLearned)

    // 同步学习数据到云端（包含学习时长）
    const totalDuration = this.calculateTodayDuration()
    this.syncLearningStatsToCloud(totalLearned, streakDays, learnedToday, reviewedToday, totalDuration)

    // 显示撒花效果
    this.showCelebration()
  },

  // 计算今日总学习时长（秒）
  calculateTodayDuration() {
    const todayStr = this.getTodayString()
    const studyRecords = wx.getStorageSync('studyRecords') || []
    const todayRecords = studyRecords.filter(r => r.date === todayStr)
    return todayRecords.reduce((sum, r) => sum + (r.duration || 0), 0)
  },

  // 同步学习数据到云端
  syncLearningStatsToCloud(totalLearned, streakDays, learnedToday, reviewedToday, duration) {
    const openid = app.globalData.openid || wx.getStorageSync('openid')

    wx.cloud.callFunction({
      name: 'saveLearningStats',
      data: {
        openid: openid,
        totalLearned: totalLearned,
        streakDays: streakDays,
        todayLearned: learnedToday,
        todayReviewed: reviewedToday,
        todayDuration: duration || 0
      },
      fail: err => {
        console.error('学习数据同步失败', err)
      }
    })
  },

  // 保存学习记录
  saveStudyRecord(durationSeconds, wordCount, mode) {
    const todayStr = this.getTodayString()
    const now = new Date()

    const studyRecords = wx.getStorageSync('studyRecords') || []

    // 添加今天的记录
    studyRecords.push({
      date: todayStr,
      time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`,
      duration: durationSeconds, // 秒
      wordCount: wordCount,
      mode: mode // 'new' or 'review'
    })

    // 只保留最近30天的记录
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const filteredRecords = studyRecords.filter(r => new Date(r.date) >= thirtyDaysAgo)

    wx.setStorageSync('studyRecords', filteredRecords)
  },

  // 显示撒花动画
  showCelebration() {
    this.setData({ showCelebration: true })

    let emojis = ['🎉', '🎊', '✨', '🌟', '💫']
    let count = 0
    const interval = setInterval(() => {
      this.setData({ celebrationEmoji: emojis[count % emojis.length] })
      count++
      if (count > 5) {
        clearInterval(interval)
        this.setData({ showWordModal: false, showCelebration: false })
        // 重新加载数据刷新首页显示
        this.loadData()
      }
    }, 150)
  }
})
