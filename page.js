'use client'
import {useEffect,useState} from 'react'
import {db,CATS,useUser} from '../../lib/db'
export default function Submit(){
 const user=useUser(),[mine,set]=useState([]),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
 const load=()=>db.from('projects').select('id,name,status').eq('user_id',user.id).then(r=>set(r.data||[]))
 useEffect(()=>{if(user)load()},[user])
 async function auth(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const up=e.nativeEvent.submitter.value==='up'
  const r=await db.auth[up?'signUp':'signInWithPassword'](f);setMsg(r.error?.message||(up?'Check your email to confirm your account.':''))}
 async function send(e){e.preventDefault();const form=e.target,fd=new FormData(form),row=Object.fromEntries([...fd].filter(([,v])=>typeof v==='string'&&v))
  delete row.rights;setBusy(true)
  const put=async f=>{const path=`${user.id}/${crypto.randomUUID()}/${f.name.replace(/[^\w.-]/g,'_')}`;const r=await db.storage.from('uploads').upload(path,f);if(r.error)throw r.error;return path}
  try{const file=fd.get('file');if(!file.size&&!row.external_url)throw Error('Add a file or an HTTPS download link.')
   row.cover_path=await put(fd.get('cover'))
   row.screenshots=await Promise.all(fd.getAll('shots').filter(f=>f.size).slice(0,5).map(put))
   if(file.size){row.file_path=await put(file);row.file_name=file.name;row.file_size=(file.size/1048576).toFixed(1)+' MB';delete row.external_url}
   if(!row.file_name||!row.file_size)throw Error('Enter the file name and size for an external link.')
   const r=await db.from('projects').insert(row);if(r.error)throw r.error
   form.reset();setMsg('Submitted. It’s pending review.');load()}catch(x){setMsg(x.message)}setBusy(false)}
 if(!user)return <form onSubmit={auth} className="panel mx-auto max-w-sm space-y-3"><h1 className="text-xl font-bold">Sign in to submit</h1><input className="field" name="email" type="email" placeholder="Email" required/><input className="field" name="password" type="password" minLength={8} placeholder="Password" required/><button className="btn" value="in">Sign in</button> <button value="up">Create account</button><p role="status">{msg}</p></form>
 const sel=(n,o)=><select name={n} className="field">{o.map(x=><option key={x}>{x}</option>)}</select>
 const file=(n,l,p)=><label className="block">{l}<input type="file" name={n} className="field" {...p}/></label>
 return <div className="mx-auto max-w-2xl space-y-4"><form onSubmit={send} className="panel space-y-3"><h1 className="text-2xl font-bold">Submit a project</h1>
 <input className="field" name="name" placeholder="Project name" required minLength={2} maxLength={80}/>{sel('console',['PS4','PS5','PS4 & PS5'])}{sel('category',CATS)}
 {['version','developer'].map(n=><input key={n} className="field" name={n} placeholder={n[0].toUpperCase()+n.slice(1)} required/>)}
 {['description','compatibility','instructions','changelog'].map(n=><textarea key={n} className="field" name={n} placeholder={n[0].toUpperCase()+n.slice(1)} rows={3} required/>)}
 {file('cover','Cover image',{accept:'image/png,image/jpeg,image/webp',required:true})}{file('shots','Screenshots (up to 5)',{accept:'image/png,image/jpeg,image/webp',multiple:true})}{file('file','Project file (.pkg .zip .7z .elf .bin)',{accept:'.pkg,.zip,.7z,.elf,.bin'})}
 <input className="field" name="external_url" type="url" placeholder="Or an authorized HTTPS download link"/><input className="field" name="file_name" placeholder="File name (link only)"/><input className="field" name="file_size" placeholder="File size (link only)"/>
 <textarea className="field" name="rights_proof" placeholder="Proof of distribution rights (license, repository link, permission)" minLength={10} required/>
 <label className="flex gap-2"><input type="checkbox" name="rights" required/>I have the right to distribute this, and it contains no pirated content.</label>
 <button className="btn" disabled={busy}>{busy?'Uploading…':'Submit for review'}</button><p role="status">{msg}</p></form>
 <section className="panel"><h2 className="font-bold">Your submissions</h2>{mine.length?mine.map(p=><p key={p.id}>{p.name}: {p.status}</p>):<p>None yet.</p>}<button onClick={()=>db.auth.signOut()} className="underline">Sign out</button></section></div>}
