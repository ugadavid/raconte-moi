window.EXCALIDRAW_ASSET_PATH = location.origin + '/'
let seq=0
const waiting = new Map()
const native=window.chrome.webview
native.addEventListener('message',({data:{id,error,result}})=>{
  const pending=waiting.get(id)
  waiting.delete(id)
  if(error) pending.reject(Object.assign(Error(error),{native:true}))
  else pending.resolve(result)
})
export function call(action,data='',title='') {
  return new Promise((resolve,reject)=>{
    const id=++seq
    waiting.set(id,{resolve,reject})
    native.postMessage({id,action,data,title})
  })
}
