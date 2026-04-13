// 转换雅思词汇 JSONL 到 ielts-words.js 格式
const fs = require('fs')
const path = require('path')

const sourceFile = '/Users/sunyo/Claude/IELTSluan_2.json'
const outputFile = path.join(__dirname, '../utils/data/ielts-words.js')

// 读取 JSONL 文件
const lines = fs.readFileSync(sourceFile, 'utf-8').split('\n').filter(line => line.trim())

const words = lines.map((line, index) => {
  try {
    const data = JSON.parse(line)
    const content = data.content.word.content

    // 获取音标（优先使用英式音标）
    const phonetic = content.ukphone || content.usphone || content.phone || ''
    const phoneticStr = phonetic ? `/${phonetic}/` : ''

    // 获取释义（从 trans 或 syno）
    let meaning = ''
    if (content.trans && content.trans.length > 0) {
      meaning = content.trans.map(t => {
        const pos = t.pos ? `${t.pos}. ` : ''
        const cn = t.tranCn || t.tran || ''
        return pos + cn
      }).join('；')
    } else if (content.syno && content.syno.synos && content.syno.synos.length > 0) {
      meaning = content.syno.synos.map(s => {
        const pos = s.pos ? `${s.pos}. ` : ''
        const tran = s.tran || ''
        return pos + tran
      }).join('；')
    }

    // 获取例句（取第一个）
    let example = ''
    if (content.sentence && content.sentence.sentences && content.sentence.sentences.length > 0) {
      const sent = content.sentence.sentences[0]
      example = `${sent.sContent} ${sent.sCn}`
    }

    return {
      word: data.headWord,
      phonetic: phoneticStr,
      meaning: meaning || '暂无释义',
      example: example || '暂无例句'
    }
  } catch (e) {
    console.error(`Error parsing line ${index + 1}:`, e.message)
    return null
  }
}).filter(w => w !== null)

console.log(`Converted ${words.length} words`)

// 生成 JS 文件
const jsContent = `// 雅思词汇数据（完整版 ${words.length} 词）
module.exports = {
  name: '雅思词汇',
  type: 'ielts',
  totalCount: ${words.length},
  words: ${JSON.stringify(words, null, 2)}
}
`

fs.writeFileSync(outputFile, jsContent, 'utf-8')
console.log(`Written to ${outputFile}`)