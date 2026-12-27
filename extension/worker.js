async function deliver(url,message) {
  const wait = () => new Promise(resolve => setTimeout(resolve,400))
  const visible = selector => [...document.querySelectorAll(selector)].filter(el => el.getClientRects().length)
  const check = () => {
    if (location.href !== url) throw Error('대상 주소 또는 로그인 상태를 확인하세요.')
  }
  const sent = () => visible('[data-message-author-role="user"]').filter(el => el.innerText.trim() === message.trim()).length
  for (let i=0;i<50;i++) {
    check()
    const editor = visible('#prompt-textarea, main [contenteditable="true"], main textarea').at(-1)
    if (!editor) { await wait(); continue }
    const read = () => (editor.value ?? editor.innerText).trim()
    if (read()) throw Error('기존 초안이 있어 중단했습니다.')
    const before = sent()
    editor.focus()
    document.execCommand('insertText',false,message)
    await wait()
    check()
    if (!editor.isConnected || read() !== message.trim()) throw Error('입력 내용을 확인할 수 없습니다.')
    const buttons = visible('button[data-testid="send-button"],button[aria-label="Send"],button[aria-label="보내기"]')
    if (buttons.length !== 1 || buttons[0].disabled) throw Error('전송 버튼을 확인하세요.')
    buttons[0].click()
    for (let j=0;j<30;j++) {
      await wait()
      check()
      if (sent()>before) return {ok:true}
    }
    throw Error('전송 결과 미확인 · 다시 보내기 전 대상 챗을 확인하세요.')
  }
  throw Error('메시지 입력창을 찾지 못했습니다. Chrome 로그인을 확인하세요.')
}

async function send({id,message}) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id) ||
      typeof message !== 'string' || !message.trim() || message.length > 8000)
    throw Error('입력 오류')
  const url = 'https://chatgpt.com/local/'+id
  const tab = await chrome.tabs.create({url,active:false})
  for (let i=0;i<60;i++) {
    await new Promise(resolve => setTimeout(resolve,300))
    const current = await chrome.tabs.get(tab.id)
    if (current.status !== 'complete' || current.url !== url) continue
    const [entry] = await chrome.scripting.executeScript({target:{tabId:tab.id},func:deliver,args:[url,message]})
    if (!entry.result?.ok) throw Error('결과 미확인 · 대상 탭을 확인하세요.')
    return entry.result
  }
  throw Error('대상 챗을 열지 못했습니다.')
}

chrome.runtime.onMessageExternal.addListener((request,sender,reply) => {
  if (!['http://127.0.0.1:3000', 'https://sand-message-psi.vercel.app'].includes(sender.origin) || sender.frameId !== 0) return false
  send(request).then(reply).catch(error => reply({ok:false,error:error.message}))
  return true
})
