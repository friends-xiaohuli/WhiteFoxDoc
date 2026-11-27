/**
 * 网站访问量统计
 *
 * https://cn.vercount.one/
 */
const scriptId = 'whitefox-vercount'
let scriptLoading = false

const useVisitData = () => {
  // 脚本会在执行时读取当前页面，快速导航无需重复排队。
  if (scriptLoading) return

  document.getElementById(scriptId)?.remove()
  const script = document.createElement('script')
  script.id = scriptId
  script.defer = true
  script.async = true
  // 调用 Vercount 接口
  script.src = 'https://cn.vercount.one/js'
  script.onload = script.onerror = () => { scriptLoading = false }
  scriptLoading = true
  document.head.appendChild(script)
}

export default useVisitData