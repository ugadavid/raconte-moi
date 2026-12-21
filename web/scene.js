import { restoreElements, exportToCanvas, exportToSvg, getCommonBounds } from '@excalidraw/excalidraw'
import sample from '../examples/Complices.excalidraw' with { type: 'json' }

export const palette = [
  ['Corail','#c93d30'],['Menthe','#007857'],['Ciel','#1167a3'],['Ocre','#a36604'],['Encre','#141416']
]
export const paper = theme => theme === 'dark' ? '#f6f7fb' : '#faf6eb'
export const example = () => read(structuredClone(sample),true)
export const blank = () => ({name:'Sans titre',elements:[],files:{}})
const validTypes = new Set('line arrow freedraw rectangle diamond ellipse image text frame'.split(' '))
export function read(doc,isExample=false) {
  if(doc.type!=='excalidraw'||!Array.isArray(doc.elements)) throw Error()
  const raw=doc.elements.filter(e=>!e.isDeleted)
  if(new Set(raw.map(e=>e.id)).size!==raw.length) throw Error()
  const files={}
  for(const e of raw) {
    if(typeof e.id!=='string'||!e.id||!validTypes.has(e.type)||
      ![e.x,e.y,e.width,e.height,e.angle,e.opacity].every(Number.isFinite)) throw Error()
    if(['line','arrow','freedraw'].includes(e.type) &&
      (!Array.isArray(e.points)||e.points.length<2||!e.points.every(p=>p.length===2&&p.every(Number.isFinite)))) throw Error()
    if(e.type==='text'&&(typeof e.text!=='string'||!Number.isFinite(e.fontSize))) throw Error()
    if(e.boundElements!=null&&!Array.isArray(e.boundElements)) throw Error()
    if(!Array.isArray(e.groupIds)||e.groupIds.some(id=>typeof id!=='string')) throw Error()
    if(e.type==='text'&&e.fontFamily===9) e.fontFamily=2
    if(e.type==='image') {
      const file=doc.files?.[e.fileId]
      if(!file || file.id!==e.fileId || !/^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,/i.test(file.dataURL)) throw Error()
      files[e.fileId]=file
    }
    e.link=null
  }
  const elements=restoreElements(raw,null,{repairBindings:true})
  if(elements.length!==raw.length) throw Error()
  return {elements,files,name:typeof doc.name==='string'?doc.name.slice(0,100):'Sans titre',
    example:isExample||doc.local?.example,dirty:!!doc.local?.dirty}
}

export function documentOf(api,name,selected=false) {
  const elements=api.getSceneElements()
  let keep=elements
  if(selected) {
    const ids=new Set(Object.keys(api.getAppState().selectedElementIds))
    for(const e of elements) if(ids.has(e.frameId)||ids.has(e.containerId)) ids.add(e.id)
    keep=elements.filter(e=>ids.has(e.id)).map(e=>({...e,
      boundElements:e.boundElements?.filter(b=>ids.has(b.id))||null,
      ...Object.fromEntries(['startBinding','endBinding'].filter(k=>e[k]&&!ids.has(e[k].elementId)).map(k=>[k,null])),
      frameId:ids.has(e.frameId)?e.frameId:null
    }))
  }
  const files={}
  for(const e of keep) if(e.fileId) files[e.fileId]=api.getFiles()[e.fileId]
  return {type:'excalidraw',version:2,source:'Raconte-moi !',name,elements:keep,appState:{},files}
}

export async function render(doc,theme,svg) {
  const elements=doc.elements.filter(e=>e.opacity>0&&
    (e.type==='image'||e.strokeColor!=='transparent'||e.backgroundColor!=='transparent'))
  if(!elements.length) throw Error()
  const [x,y,r,b]=getCommonBounds(elements)
  const longest=Math.max(r-x,b-y)+84
  const factor=Math.min(2,4096/longest)
  const opts={elements,files:doc.files,exportPadding:42,appState:{
    exportBackground:true,viewBackgroundColor:paper(theme),exportWithDarkMode:theme==='dark'
  }}
  await document.fonts.ready
  let data
  if(svg) {
    const root=await exportToSvg(opts)
    if(longest>4096) for(const key of ['width','height']) root.setAttribute(key,Number(root.getAttribute(key))*factor)
    data=new XMLSerializer().serializeToString(root)
    const img=new Image()
    const url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml'}))
    try {img.src=url; await img.decode()} finally {URL.revokeObjectURL(url)}
  } else {
    const canvas=await exportToCanvas({...opts,getDimensions:(w,h)=>({width:w*factor,height:h*factor,scale:factor})})
    data=canvas.toDataURL('image/png').split(',')[1]
    if(!data) throw Error()
  }
  return {data,reduced:factor<(svg?1:2)}
}
