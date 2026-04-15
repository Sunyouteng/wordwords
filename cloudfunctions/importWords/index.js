/* *
 * 导入单词数据到云数据库
 * 调用方式: 云函数名: importWords
 *
 * 数据格式:
 * {
 *   words: [
 *     { word: "cancel", phonetic: "/kænsl/", meaning: "取消", example: "例句" },
 *     ...
 *   ],
 *   bookType: "ielts"  // 词汇书类型
 * }
 */

const cloud = require('wx-server-sdk')
cloud.init({ env: 'cloudbase-3gb5gddn8b442129' })
const db = cloud.database()

exports.main = async (event, context) => {
  const { words, bookType } = event

  if (!words || !Array.isArray(words)) {
    return { success: false, error: 'words 参数无效' }
  }

  try {
    const collectionName = 'wordbooks'
    const batchSize = 100
    let imported = 0

    // 分批导入
    for (let i = 0; i < words.length; i += batchSize) {
      const batch = words.slice(i, i + batchSize)
      const tasks = batch.map(word => {
        return db.collection(collectionName).add({
          data: {
            word: word.word,
            phonetic: word.phonetic || '',
            meaning: word.meaning || '',
            example: word.example || '',
            collocation: word.collocation || '',
            memory: word.memory || '',
            bookType: bookType || 'ielts',
            learned: false,
            level: 0,
            nextReviewDate: null,
            createdAt: db.serverDate()
          }
        })
      })

      await Promise.all(tasks)
      imported += batch.length
      console.log(`已导入 ${imported}/${words.length}`)
    }

    return {
      success: true,
      imported,
      total: words.length
    }
  } catch (error) {
    console.error('导入失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}
