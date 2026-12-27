const test = require('node:test')
const assert = require('node:assert/strict')
const app = require('./server')
test('UI and message validation', async t => {
  const server = app.listen(0,'127.0.0.1')
  t.after(()=>server.close())
  await require('node:events').once(server,'listening')
  const base = 'http://127.0.0.1:'+server.address().port
  assert.match(await (await fetch(base)).text(),/덱스에게 알리기/)
  assert.equal((await fetch(base+'/app.js')).status,200)
  const key = require('node:crypto').randomUUID()
  for(const [id,message,expected] of [[key,'테스트',200],[key,' ',400],['bad','hello',400],[key,'a'.repeat(8001),400]]) {
    const response = await fetch(base+'/api/validate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,message})})
    assert.equal(response.status,expected)
  }
})
