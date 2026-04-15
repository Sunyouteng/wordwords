// pages/calendar/calendar.js
const app = getApp()

Page({
  data: {
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    days: [],
    studyRecords: {},
    totalDays: 0,
    studiedDays: 0,
    currentMonthStr: ''
  },

  onLoad() {
    this.initCalendar()
  },

  onShow() {
    this.loadStudyRecords()
  },

  initCalendar() {
    const now = new Date()
    const year = this.data.currentYear
    const month = this.data.currentMonth

    this.setData({
      currentMonthStr: `${year}年${month}月`
    })

    this.generateDays(year, month)
  },

  generateDays(year, month) {
    const firstDay = new Date(year, month - 1, 1).getDay()
    const daysInMonth = new Date(year, month, 0).getDate()
    const daysInPrevMonth = new Date(year, month - 1, 0).getDate()

    const days = []

    // 上个月的天数
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        day: daysInPrevMonth - i,
        isPrevMonth: true
      })
    }

    // 当前月的天数
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = this.formatDateStr(year, month, i)
      const hasStudy = this.data.studyRecords[dateStr] === true
      const isToday = this.isToday(year, month, i)

      days.push({
        day: i,
        isPrevMonth: false,
        hasStudy,
        isToday
      })
    }

    // 下个月的天数补齐到42天（6行）
    const remaining = 42 - days.length
    for (let i = 1; i <= remaining; i++) {
      days.push({
        day: i,
        isNextMonth: true
      })
    }

    // 重新计算已学习天数
    let studiedDays = 0
    for (const dateStr in this.data.studyRecords) {
      if (this.data.studyRecords[dateStr] === true) {
        const [y, m, d] = dateStr.split('-').map(Number)
        if (y === year && m === month) {
          studiedDays++
        }
      }
    }

    this.setData({
      days,
      studiedDays,
      totalDays: daysInMonth
    })
  },

  formatDateStr(year, month, day) {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  },

  isToday(year, month, day) {
    const today = new Date()
    return year === today.getFullYear() &&
           month === today.getMonth() + 1 &&
           day === today.getDate()
  },

  loadStudyRecords() {
    // 从本地存储加载学习记录
    const studyRecords = wx.getStorageSync('studyRecords') || []
    const recordMap = {}

    studyRecords.forEach(record => {
      if (record.date) {
        recordMap[record.date] = true
      }
    })

    // 也检查今日是否有学习
    const todayStats = wx.getStorageSync('todayStats') || {}
    const todayStr = this.getTodayString()
    if (todayStats.learned > 0 || todayStats.reviewed > 0) {
      recordMap[todayStr] = true
    }

    this.setData({ studyRecords: recordMap })
    this.generateDays(this.data.currentYear, this.data.currentMonth)
  },

  getTodayString() {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  },

  onPreMonth() {
    let { currentYear, currentMonth } = this.data
    if (currentMonth === 1) {
      currentMonth = 12
      currentYear--
    } else {
      currentMonth--
    }
    this.setData({ currentYear, currentMonth })
    this.initCalendar()
  },

  onNextMonth() {
    let { currentYear, currentMonth } = this.data
    if (currentMonth === 12) {
      currentMonth = 1
      currentYear++
    } else {
      currentMonth++
    }
    this.setData({ currentYear, currentMonth })
    this.initCalendar()
  },

  onBack() {
    wx.navigateBack()
  }
})
