exports.main = async (event, context) => {
  return {
    success: true,
    message: '云函数测试成功',
    timestamp: Date.now()
  }
}