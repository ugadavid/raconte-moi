import {call} from './bridge'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Excalidraw, CaptureUpdateAction, hashElementsVersion} from '@excalidraw/excalidraw'
import {example,blank,read,paper,palette,documentOf,render} from './scene'
import {Panel} from './panels'

const icons={
 menu:'M4 6h16M4 12h16M4 18h11', add:'M12 4v16M4 12h16',
 save:'M5 3h12l4 4v14H3V3h2m2 0v7h9V3M7 21v-7h10v7',
 share:'M12 15V3m-5 5 5-5 5 5M4 13v7h16v-7',
 fit:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M8 9h8v6H8z',
 dark:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12',
 light:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3l-1 1v1m0 3v.2'
}
function Tool({icon,title,click,label=false,primary=false}) {
  return <button title={title} aria-label={title} onClick={click} className={primary?'primary':''}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[icon]}/></svg>
    {label&&<span>{title}</span>}
  </button>
}
const options={canvasActions:{changeViewBackgroundColor:false,clearCanvas:false,export:false,loadScene:false,saveToActiveFile:false,toggleTheme:false,saveAsImage:false}}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const info=await call('init')
let first=example(),warning='',repair=false
for(const raw of [info.draft,info.previous]) {
  if(raw==null) continue
  try {first=read(JSON.parse(raw));repair=!!warning;break}
  catch {warning='Session illisible. Repli sur la dernière copie lisible ou l’exemple.';call('failed','restore').catch(()=>{})}
}
delete info.draft
delete info.previous

function App(){
  const [board,boardSet]=useState({...first,key:1})
  const [mode,show]=useState(''),[theme,setTheme]=useState(info.theme)
  const [title,rename]=useState(first.name),[dirty,mark]=useState(first.dirty)
  const [message,say]=useState(warning),[ink,highlight]=useState(palette[0][1])
  const [saved,savedSet]=useState(false)
  const s=useRef({title:first.name,example:first.example,dirty:first.dirty,seq:1}).current
  document.body.className=theme
  function notify(msg){
    say(msg)
    clearTimeout(s.toast)
    s.toast=setTimeout(()=>say(''),5500)
  }
  function focus(){requestAnimationFrame(()=>document.querySelector('.excalidraw')?.focus())}
  function close(){show('');focus()}
  function fit(){
    const narrow=innerWidth<1290&&document.querySelector('.App-menu__left')
    s.api.scrollToContent(s.api.getSceneElements(),{fitToViewport:true,viewportZoomFactor:.77,maxZoom:1.45,
      canvasOffsets:narrow?{left:216,right:0,top:0,bottom:0}:undefined})
  }
  async function draft(){
    clearTimeout(s.timer)
    if(!s.ok) return false
    const doc=documentOf(s.api,s.title)
    doc.local={dirty:s.dirty,example:s.example}
    try {
      const json=JSON.stringify(doc)
      if(json===s.lastDraft)return true
      await call(repair?'repair':'draft',json)
      repair=false
      s.lastDraft=json
      return true
    }
    catch {notify('Brouillon non sauvegardé. Enregistrez une copie locale.');return false}
  }
  function change(){
    s.dirty=true;mark(true)
    clearTimeout(s.timer)
    s.timer=setTimeout(draft,550)
  }
  function changed(elements,state) {
    if(s.ink!==state.currentItemStrokeColor) {
      s.ink=state.currentItemStrokeColor
      highlight(s.ink)
    }
    if(!s.ok||state.editingTextElement||state.newElement||state.draggingElement) return
    const hash=hashElementsVersion(elements)
    if(hash!==s.hash) {s.hash=hash;change()}
  }
  async function mount(api) {
    if(!api||s.api===api) return
    s.api=api
    for(let i=0;i<100 && (api.getAppState().isLoading||api.getSceneElements().length!==board.elements.length);i++) await wait(35)
    await wait(100)
    if(s.api!==api) return
    const actual=api.getSceneElements()
    if(actual.length!==board.elements.length||actual.some((e,i)=>{
      const expected=board.elements[i]
      return e.id!==expected.id||e.type!==expected.type||e.text!==expected.text||
        e.endBinding?.elementId!==expected.endBinding?.elementId||
        e.startBinding?.elementId!==expected.startBinding?.elementId||
        (e.fileId&&!api.getFiles()[e.fileId])
    })) {
      call('failed',s.op==='new'?'new':'restore').catch(()=>{})
      if(s.before) {const prev=s.before;s.before=null;switchTo(prev,'restored')}
      notify('Scène non vérifiée. Ouverture interrompue.')
      return
    }
    s.before=null
    if(actual.length) fit()
    s.hash=hashElementsVersion(actual)
    s.ok=true
    await call(s.op||'restored')
    if(s.op||repair) await draft()
    await call('ready')
    focus()
    if(RECETTE) import('../tests/scene.js').then(m=>m.check({api,fit,show,toggle,run,s,draft,notify,switchTo}))
  }
  function switchTo(next,op) {
    clearTimeout(s.timer)
    say('')
    s.ok=false;s.op=op;s.dirty=!!next.dirty;s.example=!!next.example;s.title=next.name
    rename(next.name);mark(s.dirty);savedSet(false);highlight(palette[0][1])
    boardSet({...next,key:++s.seq})
  }
  async function run(op,only=false) {
    show('')
    if(s.busy||!s.ok) return
    s.busy=true
    try {
      if(['open','example','new'].includes(op)){
        let next
        if(op==='open'){
          const raw=await call('open')
          if(raw==null) return
          next=read(JSON.parse(raw))
        }else next=op==='example'?example():blank()
        if(s.dirty&&!confirm('Remplacer le brouillon en cours ? Les modifications non enregistrées seront perdues.'))return
        s.before={...documentOf(s.api,s.title),dirty:s.dirty,example:s.example}
        switchTo(next,op==='open'?'opened':op)
        return
      }
      const doc=documentOf(s.api,s.title,only)
      const json=JSON.stringify(doc)
      let data=json,reduced=false
      if(op==='save'||op==='editable') read(JSON.parse(json))
      else ({data,reduced}=await render(doc,theme,op==='svg'))
      if(!await call(op,data,doc.name)) {notify('Opération annulée.');return}
      if(op==='save'&&json===JSON.stringify(documentOf(s.api,s.title))){
        mark(false);s.dirty=false;savedSet(true)
        if(!await draft())return
      }
      notify((op==='image'?'Image PNG copiée.':op==='save'?'Tableau enregistré et relu.':'Copie exportée et relue.')+(reduced?' Image réduite à 4 096 px.':''))
    } catch (e) {
      if(!e.native)call('failed',op==='open'?'open':op==='save'?'draft':'export').catch(()=>{})
      notify(e.message?.startsWith('Opération')?e.message:'Impossible de valider ce contenu. Vérifiez le tableau et sa taille.')
    } finally {s.busy=false;focus()}
  }
  async function toggle(){
    const next=document.body.className==='dark'?'light':'dark'
    setTheme(next)
    s.api.updateScene({appState:{viewBackgroundColor:paper(next)},captureUpdate:CaptureUpdateAction.NEVER})
    try {await call('theme',next)} catch {notify('Préférence non enregistrée.')}
    close()
  }
  function color(c){
    const api=s.api
    const selected=api.getAppState().selectedElementIds
    api.updateScene({elements:api.getSceneElementsIncludingDeleted().map(e=>
      selected[e.id]||selected[e.containerId]?{...e,strokeColor:c,version:e.version+1,versionNonce:Math.floor(Math.random()*2**30)}:e),
      appState:{currentItemStrokeColor:c},captureUpdate:CaptureUpdateAction.IMMEDIATELY})
    highlight(c);focus()
  }
  useEffect(()=>{
    if(!warning)return
    const timer=setTimeout(()=>say(current=>current===warning?'':current),6500)
    return ()=>clearTimeout(timer)
  },[])
  useEffect(()=>{
    window.finish=async()=>{
      if(s.busy||!s.ok) return
      document.activeElement?.blur()
      await wait(90)
      if(await draft()||confirm('Brouillon non sauvegardé. Quitter malgré tout ?'))call('close')
    }
    function key(e){
      if(mode&&mode!=='menu') {if(e.key==='Escape'){e.preventDefault();close()}e.stopPropagation();return}
      if(e.key==='Escape'&&mode){close();return}
      const cmd=e.ctrlKey&&{s:'save',o:'open',n:'new',e:'share'}[e.key.toLowerCase()]
      if(!cmd&&e.key!=='F1')return
      e.stopPropagation();e.preventDefault()
      if(!cmd) {show('help');return}
      document.activeElement?.blur()
      setTimeout(()=>cmd==='share'?show('share'):run(cmd),60)
    }
    function outside(e){if(mode==='menu'&&!e.target.closest('.menu,.identity'))show('')}
    function prevent(e){e.preventDefault();e.stopPropagation()}
    window.addEventListener('keydown',key,true)
    window.addEventListener('pointerdown',outside,true)
    window.addEventListener('drop',prevent,true)
    return ()=>{
      window.removeEventListener('keydown',key,true)
      window.removeEventListener('pointerdown',outside,true)
      window.removeEventListener('drop',prevent,true)
    }
  })
  const other=theme==='dark'?'light':'dark'
  return <>
    <Excalidraw key={board.key} excalidrawAPI={mount} theme={theme} langCode="fr-FR"
      initialData={{elements:board.elements,files:board.files,appState:{viewBackgroundColor:paper(theme),
        currentItemStrokeColor:palette[0][1],currentItemFontFamily:5,currentItemFontSize:28,currentItemFillStyle:'cross-hatch'}}}
      UIOptions={options} onChange={changed} onLinkOpen={(_,e)=>e.preventDefault()} aiEnabled={false}/>
    <div className="rm identity">
      <Tool icon="menu" title="Menu" click={()=>show(mode==='menu'?'':'menu')}/>
      <img src="/Corail-128.png" alt="Corail" width="32" height="32" draggable="false"/>
      <div><strong>Raconte-moi !</strong><small>{dirty?'Modifié':saved?'Enregistré':board.example?'Exemple':board.key===1?'Session locale':'Tableau local'}</small>
      <input aria-label="Titre du tableau" maxLength={100} value={title} onFocus={e=>e.target.select()}
        onKeyDown={e=>{if(['Enter','Escape'].includes(e.key)) {e.target.blur();focus()}e.stopPropagation()}}
        onChange={e=>{s.title=e.target.value;rename(s.title);change()}} placeholder="Sans titre"/></div>
    </div>
    <div className="rm actions">
      <Tool icon="add" title="Nouveau tableau" click={()=>run('new')}/>
      <Tool icon="save" title="Enregistrer sous" click={()=>run('save')}/>
      <Tool icon="share" title="Partager mon idée" label primary click={()=>show('share')}/>
    </div>
    <div className="rm palette">{palette.map(([name,c])=><button key={c} title={name} onClick={()=>color(c)}
      className={ink===c?'chosen':''}><i style={{'--color':c,filter:theme==='dark'?'invert(93%) hue-rotate(180deg)':'none'}}/></button>)}</div>
    <div className="rm foot">
      <Tool icon="fit" title="Tout voir" click={fit}/>
      <Tool icon={other} title={other==='dark'?'Thème sombre':'Thème clair'} click={toggle}/>
      <Tool icon="help" title="Aide" label click={()=>show('help')}/>
    </div>
    {mode==='menu'&&<div className="rm menu">
      <button onClick={()=>run('new')}>Nouveau tableau<kbd>Ctrl N</kbd></button>
      <button onClick={()=>run('open')}>Ouvrir…<kbd>Ctrl O</kbd></button>
      <button onClick={()=>run('save')}>Enregistrer sous…<kbd>Ctrl S</kbd></button>
      <button onClick={()=>run('example')}>Retrouver l’exemple</button>
      <button onClick={()=>show('help')}>Aide et diagnostic<kbd>F1</kbd></button>
    </div>}
    {mode&&mode!=='menu'&&<Panel key={mode} mode={mode} info={info} show={show} close={close} share={run}
      hasSelection={!!Object.keys(s.api?.getAppState().selectedElementIds||{}).length}/>}
    {message&&<div className="toast" role="status">{message}</div>}
  </>
}
window.addEventListener('unhandledrejection',()=>{if(!document.querySelector('canvas'))document.getElementById('root').textContent='Ouverture impossible.'})
createRoot(document.getElementById('root')).render(<App/>)
