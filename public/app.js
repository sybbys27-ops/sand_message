const get = id => document.getElementById(id)
const threads = new Map(JSON.parse(localStorage.threads || '[]'))
const list = get('list')
const statusBox = get('status')
const target = get('target')
const alias = get('alias')
const body = get('body')
const ext = get('ext')
ext.value = localStorage.extensionId || ''
ext.onchange = () => localStorage.extensionId = ext.value.trim()
function refresh(id = '') {
  localStorage.threads = JSON.stringify([...threads])
  list.replaceChildren(new Option('새 스레드', ''))
  for (const [key,name] of threads) list.add(new Option(name+' · '+key,key))
  list.value = id
  list.onchange()
}
list.onchange = () => {
  target.value = list.value
  alias.value = threads.get(list.value) || ''
  statusBox.textContent = ''
}
refresh()
function threadId() {
  const id = target.value.trim().replace(/^https:\/\/chatgpt\.com\/local\//,'').replace(/\/$/,'').toLowerCase()
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)) throw Error('스레드 ID를 확인하세요.')
  return id
}
get('save').onclick = () => {
  try {
    const id = threadId()
    if (!alias.value.trim()) throw Error('이름을 입력하세요.')
    threads.set(id,alias.value.trim())
    refresh(id)
    statusBox.textContent = '이 브라우저에 저장했습니다.'
  } catch(e) { statusBox.textContent = e.message }
}
get('remove').onclick = () => {
  if (list.value && confirm(threads.get(list.value)+'을 목록에서 삭제할까요?')) {
    threads.delete(list.value)
    refresh()
  }
}
get('send').onclick = async () => {
  const controls = document.querySelectorAll('button,input,select,textarea')
  try {
    const id = threadId()
    const message = body.value
    if (!message.trim()) throw Error('메시지를 입력하세요.')
    if (!window.chrome?.runtime?.sendMessage || !/^[a-p]{32}$/.test(ext.value.trim()))
      throw Error('Chrome에서 확장 프로그램을 연결하세요.')
    controls.forEach(el => el.disabled = true)
    statusBox.textContent = '전송 확인 중…'
    const response = await fetch('/api/validate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,message})})
    if (!response.ok || !(await response.json()).valid) throw Error('입력값을 확인하세요.')
    const result = await chrome.runtime.sendMessage(ext.value.trim(),{id,message})
    if (!result?.ok) throw Error(result?.error || '전송 결과 미확인')
    statusBox.textContent = '보낸 메시지가 대상 챗에 표시되었습니다.'
    body.value = ''
  } catch(e) { statusBox.textContent = e.message }
  finally { controls.forEach(el => el.disabled = false) }
}
