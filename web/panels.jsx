import React,{useState,useEffect,useRef} from 'react'
import {call} from './bridge'

function Help({info,show}) {
  const [page,set]=useState(0)
  return <>
    <nav>{['Présentation','Raccourcis','Version','Outils'].map((s,i)=>
      <button key={s} className={page===i?'primary':''} onClick={()=>set(i)}>{s}</button>)}</nav>
    {[
      <><b>Un trait pour commencer</b>
      <p>Choisissez le crayon, puis glissez. Avec la flèche, partez du bord d’une forme et relâchez près d’une autre quand son contour s’allume. Déplacez la forme pour voir le lien suivre.</p>
      <p>Modifiez le titre en haut à gauche. Le menu ☰ ouvre un autre tableau ou l’exemple. Ctrl + S crée un fichier éditable local. Le dernier brouillon revient au démarrage, même après une interruption.</p>
      <p>La sauvegarde de secours précédente se trouve dans %LOCALAPPDATA%\McSkys\Raconte-moi\session.json.previous. Ouvrez-la par le menu. Partager crée une copie locale, sans envoi.</p></>,
      <><p>V sélection · H main · R rectangle · D losange · O ellipse · A flèche · L ligne · P crayon · T texte · E gomme</p>
      <p>Espace + glisser pour naviguer · Ctrl + molette pour zoomer au pointeur · Maj + 1 pour tout voir · double-clic pour écrire</p>
      <p>Maj + clic pour ajouter à la sélection · Ctrl + D dupliquer · Suppr effacer · Ctrl + Z annuler · Ctrl + Y rétablir</p>
      <p>Ctrl + N nouveau · Ctrl + O ouvrir · Ctrl + S enregistrer sous · Ctrl + Maj + E partager · F1 aide · Échap revenir</p></>,
      <><b>Raconte-moi ! {info.version}</b><p>Code source de la compilation</p><code>{info.revision}</code>
      <p>Windows x64 · .NET 10 WinForms · WebView2 1.0.4370.26 Evergreen · Excalidraw 0.18.1 et React 18.3.1 (MIT) · Excalifont (SIL OFL 1.1).</p>
      <button onClick={()=>show('notices')}>Lire les notices hors ligne</button></>,
      <><p>Diagnostic local sans contenu du tableau. Les traces récentes restent en mémoire si le journal est indisponible.</p>
      <button className="wide" onClick={()=>show('journal')}>Consulter et copier le journal</button>
      <button className="wide" onClick={()=>call('folder')}>Ouvrir le dossier des logs</button>
      <button className="wide" onClick={()=>show('freeze')}>Quelque chose n’a pas fonctionné</button></>
    ][page]}
  </>
}

function Traces({mode}) {
  const [data,set]=useState(''),[withLog,toggle]=useState(true),[status,note]=useState('')
  const [expected,want]=useState(''),[observed,got]=useState('')
  useEffect(()=>{
    const p=mode==='notices'?fetch('/notices.txt').then(r=>r.text()):call(mode)
    p.then(set).catch(()=>note('Lecture impossible.'))
  },[mode])
  const ticket=mode==='freeze'
  const result=ticket?'Raconte-moi ! · My Tickets\nAttendu — '+expected+'\nConstaté — '+observed+(withLog?'\n'+data:''):data
  return <>
    {ticket&&<>
      <p>Destination prévue · My Tickets → Raconte-moi !<br/>Copie manuelle uniquement. Retirez tout détail privé avant de copier.</p>
      <label>Ce que j’attendais<input value={expected} onChange={e=>want(e.target.value)}/></label>
      <label>Ce que j’ai constaté<input value={observed} onChange={e=>got(e.target.value)}/></label>
      <label><input type="checkbox" checked={withLog} onChange={()=>toggle(!withLog)}/> Inclure les deux dernières minutes figées</label>
      <div>Aperçu de la copie</div>
    </>}
    <pre>{result}</pre>
    {mode!=='notices'&&<button onClick={()=>call('copy',result).then(()=>note('Copié dans le presse-papiers.')).catch(()=>note('Copie impossible.'))}>Copier</button>}
    {status}
  </>
}

export function Panel({mode,info,show,close,share,hasSelection}) {
  const ref=useRef()
  const [only,choose]=useState(hasSelection)
  useEffect(()=>{ref.current.showModal()},[])
  const title={help:'Aide',share:'Partager mon idée',notices:'Notices et licences',journal:'Journal local',freeze:'Signalement local'}[mode]
  return <dialog ref={ref} onCancel={close} aria-label={title}>
    <button className="exit" onClick={close}>{mode==='freeze'?'Annuler':'Fermer'}</button>
    <h2>{title}</h2>
    {mode==='help'?<Help info={info} show={show}/>:mode==='share'?<>
      <p>{only?'Uniquement les objets sélectionnés.':'Tout le tableau, même hors écran.'} Image limitée à 4 096 px sur le grand côté. Aucun envoi.</p>
      {hasSelection&&<label><input type="checkbox" checked={only} onChange={()=>choose(!only)}/> Ma sélection uniquement</label>}
      {Object.entries({image:'Copier l’image PNG',png:'Exporter en PNG',svg:'Exporter en SVG',editable:'Exporter une copie éditable (.excalidraw)'}).map(([k,s])=>
        <button key={k} className={'wide '+(k==='image'?'primary':'')} onClick={()=>share(k,only)}>{s}</button>)}
    </>:<Traces mode={mode}/>}
  </dialog>
}
