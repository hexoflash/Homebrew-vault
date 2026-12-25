'use client'
import {useEffect,useRef,useState} from 'react'
import {db} from '../lib/db'
export default function Ad({slot,className=''}){
 const [on,set]=useState(false),done=useRef(false),client=process.env.NEXT_PUBLIC_ADSENSE_CLIENT
 useEffect(()=>{db.from('settings').select('ads').single().then(r=>set(!!r.data?.ads[slot]))},[slot])
 useEffect(()=>{if(on&&client&&!done.current){done.current=true;(window.adsbygoogle=window.adsbygoogle||[]).push({})}},[on,client])
 if(!on)return null
 return <aside className={'my-8 text-center text-xs text-zinc-500 '+className}>Sponsored
  {client?<ins className="adsbygoogle block" data-ad-client={client} data-ad-slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT} data-ad-format="auto" data-full-width-responsive="true"/>
  :<div className="mt-1 grid h-24 place-items-center rounded-lg border border-dashed border-white/10">Ad space</div>}</aside>}
