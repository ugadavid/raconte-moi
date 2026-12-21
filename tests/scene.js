import {call} from '../web/bridge'
import {example,blank,documentOf,render,read} from '../web/scene'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const test=c=>call('test',c)
const log=s=>test('log '+s)
const shot=async n=>{await wait(550);await test(n)}
let phase=0
export async function check({api,fit,show,toggle,run,s,draft,switchTo}){
 try{
  await wait(450)
  const doc=()=>documentOf(api,s.title)
  const assert=async (ok,label)=>{await log((ok?'OK ':'ÉCHEC ')+label);if(!ok)throw Error(label)}
  if(phase++===0) {
    await assert(await test('names'),'suggestions Windows et relecture des titres d’origine')
    await shot('reprise')
    const user=doc(), original=JSON.stringify(user)
    const [r,t,a,p]=user.elements
    await assert(user.elements.length===4&&r.x===607&&t.text==='lune'&&a.endBinding.elementId===r.id&&p.points.length>2,'reprise de la scène interrompue')
    await assert(await test('repair'),'primaire réparé et secours intact')
    await call('save',original)
    await test('lock')
    let denied=false
    try {await call('save',JSON.stringify({...user,name:'REFUS'}))} catch {denied=true}
    await test('unlock')
    await assert(denied&&await call('open')===original,'refus contrôlé et relecture intacte')
    await assert((await call('freeze')).includes('io-save'),'trace du refus')
    await assert(await test('memory')===512,'tampon borné si dossier indisponible')
    show('freeze');await shot('ticket');show('')
    switchTo(example(),'example')
  }else if(phase===2){
    await shot('sombre')
    await log(document.querySelector('.App-toolbar')?.getBoundingClientRect().width+' px barre, '+api.getAppState().zoom.value+' zoom')
    await assert(document.fonts.check('28px Excalifont','Une idée'),'police disponible')
    await toggle();await shot('clair');await toggle()
    await test('small');await wait(500);fit();await shot('petit')
    api.setActiveTool({type:'text'});await wait(300);fit();await shot('inspecteur')
    api.setActiveTool({type:'selection'});await test('max');await wait(400);fit()
    const big=doc()
    api.updateScene({appState:{scrollX:-1600,scrollY:20}})
    await shot('horsvue')
    await assert(JSON.stringify(doc())===JSON.stringify(big),'caméra indépendante')
    for(const kind of ['png','svg','image']){
      const {data}=await render(doc(),'dark',kind==='svg')
      await assert(await call(kind,data),'relecture '+kind)
      if(kind==='svg'){
        const img=new Image()
        img.src='data:image/svg+xml;base64,'+await test('svg')
        await img.decode()
        const canvas=document.createElement('canvas')
        canvas.width=img.width;canvas.height=img.height
        canvas.getContext('2d').drawImage(img,0,0)
        await test('raster '+canvas.toDataURL().split(',')[1])
      }
    }
    const rect=doc().elements.find(e=>e.type==='rectangle')
    api.updateScene({appState:{selectedElementIds:{[rect.id]:true}}})
    await wait(200)
    const sel=documentOf(api,s.title,true)
    await assert(read(sel).elements.length===2,'sélection avec texte lié')
    await assert((await render({...big,elements:[rect,{...rect,id:'autre',x:7000}]},'dark',false)).reduced,'borne 4096')
    switchTo(blank(),'new')
  }else if(phase===3){
    await shot('vide')
    await assert(!doc().elements.length,'vide')
    await run('open')
  }else{
    await assert(doc().elements.length===4&&doc().elements[1].text==='lune','réouverture indépendante')
    await draft()
    await log('FIN')
    await test('done')
  }
 }catch(e){await log(String(e)+' '+e.stack?.slice(0,400));await test('done')}
}
