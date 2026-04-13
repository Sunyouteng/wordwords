/**
 * 生成数据库导入文件（JSON Lines 格式）
 */

const fs = require('fs')
const path = require('path')

const ieltsFile = path.join(__dirname, '../utils/data/ielts.json')
const toeflFile = path.join(__dirname, '../utils/data/toefl.json')
const outputFile = path.join(__dirname, '../utils/data/vocab-for-import.jsonl')

const ieltsData = JSON.parse(fs.readFileSync(ieltsFile, 'utf-8'))
const toeflData = JSON.parse(fs.readFileSync(toeflFile, 'utf-8'))

function convertForDb(words, bookType) {
  return words.map(word => {
    return {
      word: word.word,
      phonetic: word.phonetic,
      meaning: word.meaning,
      example: word.example,
      collocation: word.collocation,
      memory: word.memory,
      bookType: bookType,
      learned: false,
      level: 0,
      nextReviewDate: null
    }
  })
}

const records = [
  ...convertForDb(ieltsData.words, 'ielts'),
  ...convertForDb(toeflData.words, 'toefl')
]

// JSON Lines 格式：每行一个 JSON 对象
const lines = records.map(r => JSON.stringify(r)).join('\n')

fs.writeFileSync(outputFile, lines, 'utf-8')

console.log(`转换完成！`)
console.log(`IELTS: ${ieltsData.words.length} 条`)
console.log(`TOEFL: ${toeflData.words.length} 条`)
console.log(`合计: ${records.length} 条记录`)
console.log(`保存到: ${outputFile}`)
console.log(``)
console.log(`导入方式：`)
console.log(`1. 云开发 -> 数据库 -> wordbooks`)
console.log(`2. 点击"导入"`)
console.log(`3. 格式选择 "JSON Lines"`)
console.log(`4. 选择此文件导入`)
