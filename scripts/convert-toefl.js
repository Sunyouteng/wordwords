/**
 * 下载并转换托福词汇
 */

const https = require('https')
const http = require('http')
const fs = require('fs')
const path = require('path')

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

function convertWord(sourceWord) {
  const content = sourceWord.content?.word?.content || {}

  const word = sourceWord.headWord || ''
  const phonetic = content.ukphone || content.usphone || content.phone || ''
  let meaning = ''
  if (content.trans && content.trans.length > 0) {
    meaning = content.trans.map(t => {
      const pos = t.pos ? `${t.pos}. ` : ''
      const cn = t.tranCn || t.tran || ''
      return pos + cn
    }).join('；')
  }

  let example = ''
  if (content.sentence?.sentences && content.sentence.sentences.length > 0) {
    const sent = content.sentence.sentences[0]
    example = sent.sContent ? `${sent.sContent} ${sent.sCn || ''}` : ''
  }

  let collocation = ''
  if (content.phrase?.phrases && content.phrase.phrases.length > 0) {
    collocation = content.phrase.phrases.map(p => `${p.pContent} ${p.pCn}`).join('；')
  }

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

async function main() {
  const sourceUrl = 'https://raw.githubusercontent.com/KyleBing/english-vocabulary/master/json_original/json-full/TOEFL_3.json'
  const sourceFile = path.join(__dirname, 'TOEFL_3_source.json')
  const outputFile = path.join(__dirname, '../utils/data/toefl.json')

  console.log('开始下载托福词汇...')

  try {
    await downloadFile(sourceUrl, sourceFile)
    console.log('下载完成！')

    const sourceData = JSON.parse(fs.readFileSync(sourceFile, 'utf-8'))
    console.log(`共 ${sourceData.length} 个单词`)

    const convertedWords = sourceData.map(convertWord).filter(w => w.word)

    const result = {
      name: '托福词汇',
      type: 'toefl',
      totalCount: convertedWords.length,
      words: convertedWords
    }

    fs.writeFileSync(outputFile, JSON.stringify(result, null, 2), 'utf-8')
    console.log(`转换完成！保存到 ${outputFile}`)

    fs.unlinkSync(sourceFile)

    console.log('\n转换后的数据格式:')
    console.log(JSON.stringify(result.words[0], null, 2))

  } catch (error) {
    console.error('处理失败:', error)
  }
}

main()
