/**
 * 词汇导入脚本
 *
 * 使用方法:
 * 1. 先在微信开发者工具中部署 cloudfunctions/importWords 云函数
 * 2. 在云数据库中创建 wordbooks 集合
 * 3. 运行: node import-vocab.js
 */

const https = require('https')
const http = require('http')
const fs = require('fs')
const path = require('path')

// 下载文件
function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http
    const file = fs.createWriteStream(dest)

    protocol.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        const redirectUrl = response.headers.location
        file.close()
        fs.unlinkSync(dest)
        downloadFile(redirectUrl, dest).then(resolve).catch(reject)
        return
      }

      response.pipe(file)
      file.on('finish', () => {
        file.close()
        resolve()
      })
    }).on('error', (err) => {
      fs.unlinkSync(dest)
      reject(err)
    })
  })
}

// 转换 IELTS JSON 为我们的格式
function convertWord(sourceWord) {
  const content = sourceWord.content?.word?.content || {}

  // 获取单词
  const word = sourceWord.headWord || ''

  // 获取音标 (优先使用英式音标)
  const phonetic = content.ukphone || content.usphone || content.phone || ''

  // 获取释义 (合并所有翻译)
  let meaning = ''
  if (content.trans && content.trans.length > 0) {
    meaning = content.trans.map(t => {
      const pos = t.pos ? `${t.pos}. ` : ''
      const cn = t.tranCn || t.tran || ''
      return pos + cn
    }).join('；')
  }

  // 获取例句
  let example = ''
  if (content.sentence?.sentences && content.sentence.sentences.length > 0) {
    const sent = content.sentence.sentences[0]
    example = sent.sContent ? `${sent.sContent} ${sent.sCn || ''}` : ''
  }

  // 获取短语搭配
  let collocation = ''
  if (content.phrase?.phrases && content.phrase.phrases.length > 0) {
    collocation = content.phrase.phrases.map(p => `${p.pContent} ${p.pCn}`).join('；')
  }

  // 获取记忆法
  let memory = ''
  if (content.remMethod?.val) {
    memory = content.remMethod.val
  }

  return {
    word: word.toLowerCase(),
    phonetic: '/' + phonetic.replace(/[/\\]/g, '') + '/',
    meaning: meaning.replace(/\s+/g, ' ').trim(),
    example: example.replace(/\s+/g, ' ').trim(),
    collocation: collocation.replace(/\s+/g, ' ').trim(),
    memory: memory.replace(/\s+/g, ' ').trim()
  }
}

// 主函数
async function main() {
  const sourceUrl = 'https://raw.githubusercontent.com/KyleBing/english-vocabulary/master/json_original/json-full/IELTS_2.json'
  const sourceFile = path.join(__dirname, 'IELTS_2_source.json')
  const outputFile = path.join(__dirname, 'IELTS_2_converted.json')

  console.log('开始下载词汇文件...')

  try {
    await downloadFile(sourceUrl, sourceFile)
    console.log('下载完成！')

    console.log('读取并转换数据...')
    const sourceData = JSON.parse(fs.readFileSync(sourceFile, 'utf-8'))
    console.log(`共 ${sourceData.length} 个单词`)

    const convertedWords = sourceData.map(convertWord).filter(w => w.word)

    const result = {
      name: '雅思词汇',
      type: 'ielts',
      totalCount: convertedWords.length,
      words: convertedWords
    }

    fs.writeFileSync(outputFile, JSON.stringify(result, null, 2), 'utf-8')
    console.log(`转换完成！保存到 ${outputFile}`)

    // 保存一份简化版本（供本地使用）
    const simpleFile = path.join(__dirname, '../utils/data/ielts.json')
    fs.writeFileSync(simpleFile, JSON.stringify(result, null, 2), 'utf-8')
    console.log(`同步保存到 ${simpleFile}`)

    // 清理源文件
    fs.unlinkSync(sourceFile)

    console.log('\n转换后的数据格式:')
    console.log(JSON.stringify(result.words[0], null, 2))

  } catch (error) {
    console.error('处理失败:', error)
  }
}

main()
