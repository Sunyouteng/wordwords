/**
 * 词汇文本解析脚本
 * 用法: node parse-words.js input.txt output.json
 *
 * 输入格式:
 * word /phonetic/
 * n.词性 释义
 * [例] English sentence.中文翻译。
 * 搭 collocation 搭配
 * [记] 记忆法
 */

const fs = require('fs')

// 解析词汇文本
function parseWords(text) {
  const words = []
  const entries = text.split(/\n(?=[a-z])/i)

  for (const entry of entries) {
    if (!entry.trim()) continue

    const lines = entry.trim().split('\n')
    let word = '', phonetic = '', meaning = '', example = '', collocation = '',记忆法 = ''

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()

      // 匹配单词和音标: globe /glaub/
      const wordMatch = line.match(/^([a-z]+)\s+\/([^\/]+)\//i)
      if (wordMatch) {
        word = wordMatch[1].toLowerCase()
        phonetic = wordMatch[2]
        meaning = line.replace(wordMatch[0], '').trim()
        continue
      }

      // 匹配例句: [例] 或 例
      if (line.startsWith('例]') || line.startsWith('例句]')) {
        example = line.replace(/^例[句]?\s*/, '').trim()
        continue
      }

      // 匹配中文解释行 (n., adj., v. 等开头)
      if (/^[nva]\.|^adj|^vt|^vi|^n[^a-z]/i.test(line)) {
        if (!meaning) {
          meaning = line.replace(/^\[记\]\s*/, '').trim()
        } else {
          meaning += ' ' + line.trim()
        }
        continue
      }

      // 匹配记忆法: [记]
      if (line.startsWith('['记']') || line.startsWith('记]')) {
        记忆法 = line.replace(/^\[\记\]\s*/, '').trim()
        continue
      }

      // 匹配搭配: 搭
      if (line.startsWith('搭]') || line.startsWith('搭 ')) {
        collocation = line.replace(/^搭\s*/, '').trim()
        continue
      }

      // 处理无音标格式的单词 (如 i5 global adj.全球的)
      if (/^[i0-9]+\s+[a-z]+\s+/.test(line)) {
        const parts = line.split(/\s+/)
        if (!word && parts.length >= 2) {
          // 跳过序号
          const wordPart = parts.find(p => /^[a-z]+$/.test(p))
          if (wordPart) {
            word = wordPart.toLowerCase()
          }
        }
        continue
      }

      // 处理续行的释义
      if (meaning && !wordMatch && !line.startsWith('[') && !line.startsWith('例') && !line.startsWith('搭')) {
        meaning += ' ' + line
      }

      // 处理续行的例句
      if (example && !line.startsWith('[') && !line.startsWith('例') && !line.startsWith('搭') && !line.startsWith('i')) {
        example += ' ' + line
      }
    }

    if (word) {
      words.push({
        word,
        phonetic: phonetic || '',
        meaning: meaning || '',
        example: example || '',
        collocation: collocation || '',
        memory: 记忆法 || ''
      })
    }
  }

  return words
}

// 主函数
function main() {
  const args = process.argv.slice(2)
  if (args.length < 2) {
    console.log('用法: node parse-words.js input.txt output.json')
    return
  }

  const inputFile = args[0]
  const outputFile = args[1]

  const text = fs.readFileSync(inputFile, 'utf-8')
  const words = parseWords(text)

  const result = {
    name: '雅思词汇真经',
    type: 'ielts',
    totalCount: words.length,
    words: words
  }

  fs.writeFileSync(outputFile, JSON.stringify(result, null, 2), 'utf-8')
  console.log(`解析完成！共 ${words.length} 个单词，已保存到 ${outputFile}`)
}

main()
