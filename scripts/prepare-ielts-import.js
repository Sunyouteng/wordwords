/**
 * 生成 IELTS 数据库导入文件（JSON Lines 格式）
 */

const fs = require('fs')
const path = require('path')

const sourceFile = path.join(__dirname, '../utils/data/ielts.json')
const outputFile = path.join(__dirname, '../utils/data/ielts-for-db.jsonl')

const data = JSON.parse(fs.readFileSync(sourceFile, 'utf-8'))

const records = data.words.map(word => {
  return {
    word: word.word,
    phonetic: word.phonetic,
    meaning: word.meaning,
    example: word.example,
    collocation: word.collocation,
    memory: word.memory,
    bookType: 'ielts',
    learned: false,
    level: 0,
    nextReviewDate: null
  }
})

// JSON Lines 格式
const lines = records.map(r => JSON.stringify(r)).join('\n')
fs.writeFileSync(outputFile, lines, 'utf-8')

console.log(`转换完成！`)
console.log(`共 ${records.length} 条记录`)
console.log(`保存到: ${outputFile}`)
