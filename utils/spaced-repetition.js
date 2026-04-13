/**
 * 艾宾浩斯记忆曲线算法
 * 简化版复习间隔：[1, 2, 4, 7, 14, 30] 天
 */

// 复习间隔数组（天数）
const REVIEW_INTERVALS = [1, 2, 4, 7, 14, 30]

/**
 * 获取单词的下一个复习日期
 * @param {number} level - 当前记忆等级 (0-5)
 * @param {string} status - 记忆状态：'again'（不认识）, 'good'（认识）
 * @returns {Object} - { nextReviewDate, newLevel }
 */
function getNextReview(level, status) {
  let newLevel

  if (status === 'again') {
    // 不认识：重置为第1级
    newLevel = 0
  } else {
    // 认识：升级（最高5级）
    newLevel = Math.min(level + 1, REVIEW_INTERVALS.length - 1)
  }

  const interval = REVIEW_INTERVALS[newLevel]
  const nextReviewDate = getDateAfterDays(interval)

  return {
    nextReviewDate,
    newLevel
  }
}

/**
 * 获取指定天数后的日期
 * @param {number} days - 天数
 * @returns {Date}
 */
function getDateAfterDays(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

/**
 * 获取今日应该复习的单词
 * @param {Array} words - 单词列表，每个包含 nextReviewDate
 * @returns {Array} - 到期需要复习的单词
 */
function getDueWords(words) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return words.filter(word => {
    if (!word.nextReviewDate) return true // 新单词需要学习
    const reviewDate = new Date(word.nextReviewDate)
    reviewDate.setHours(0, 0, 0, 0)
    return reviewDate <= today
  })
}

/**
 * 计算学习进度
 * @param {number} learnedCount - 已学习单词数
 * @param {number} totalCount - 总单词数
 * @returns {number} - 进度百分比
 */
function calculateProgress(learnedCount, totalCount) {
  if (totalCount === 0) return 0
  return Math.round((learnedCount / totalCount) * 100)
}

/**
 * 获取复习状态的显示文本
 * @param {number} level - 当前等级
 * @returns {string}
 */
function getLevelText(level) {
  const texts = ['初识', '短时', '短时', '中时', '长时', '永久']
  return texts[level] || '未知'
}

/**
 * 计算今日学习任务
 * @param {Object} plan - 学习计划 { dailyNewWords, dailyReviewWords }
 * @param {number} newWordsAvailable - 可学习的新单词数
 * @param {number} reviewWordsDue - 到期复习的单词数
 * @returns {Object} - { todayNewWords, todayReviewWords }
 */
function calculateDailyTasks(plan, newWordsAvailable, reviewWordsDue) {
  const todayNewWords = Math.min(plan.dailyNewWords, newWordsAvailable)
  const todayReviewWords = Math.min(plan.dailyReviewWords, reviewWordsDue)

  return {
    todayNewWords,
    todayReviewWords,
    totalTasks: todayNewWords + todayReviewWords
  }
}

/**
 * 根据计划计算每日新单词数量
 * @param {number} totalWords - 总单词数
 * @param {number} daysLeft - 剩余天数
 * @returns {number} - 每日应学新单词数
 */
function calculateDailyNewWords(totalWords, daysLeft) {
  if (daysLeft <= 0) return 0
  return Math.ceil(totalWords / daysLeft)
}

/**
 * 获取复习队列中到期的单词数
 * @param {Array} reviewQueue - 复习队列
 * @returns {number} - 到期应复习的单词数
 */
function getDueReviewCount(reviewQueue) {
  if (!reviewQueue || !Array.length) return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return reviewQueue.filter(item => {
    if (!item.nextReviewDate) return false
    const reviewDate = new Date(item.nextReviewDate)
    reviewDate.setHours(0, 0, 0, 0)
    return reviewDate <= today
  }).length
}

module.exports = {
  REVIEW_INTERVALS,
  getNextReview,
  getDateAfterDays,
  getDueWords,
  calculateProgress,
  getLevelText,
  calculateDailyTasks,
  calculateDailyNewWords,
  getDueReviewCount
}
