import React, {useState} from 'react'
import api from '../lib/api'
import clsx from 'clsx'

export default function SecretCard({secret, onChange}){
  const [revealed, setRevealed] = useState(false)
  const [value, setValue] = useState('')
  const [localAttempts, setLocalAttempts] = useState(0)
  const [loading, setLoading] = useState(false)

  async function reveal(passphrase=''){
    setLoading(true)
    try{
      const r = await api.post(`/api/secrets/${secret.id}/reveal`, { passphrase })
      setValue(r.data.value)
      setRevealed(true)
      onChange()
    }catch(err){
      const d = err.response?.data
      if(d && d.warn) alert(d.warn)
      if(d && d.locked) alert('This key is locked for 24 hours')
      setLocalAttempts((a)=>a+1)
    }finally{ setLoading(false) }
  }

  async function createShare(){
    const r = await api.post(`/api/share`, { secretId: secret.id, expiryHours:1, oneTime:true })
    window.prompt('Copy share link', r.data.url)
    onChange()
  }

  const locked = secret.locked

  return (
    <div className={clsx('p-4 border rounded', locked ? 'opacity-60 bg-slate-50' : 'bg-white')}>
      <div className="flex items-center justify-between">
        <div>
          <div className="font-medium">{secret.name}</div>
          <div className="text-xs opacity-60">{secret.tags}</div>
        </div>
        <div>
          {locked ? <div className="text-red-600 font-medium">Locked</div> : <button className="text-sm px-3 py-1 border rounded" onClick={()=>reveal()}>Reveal</button>}
        </div>
      </div>
      {revealed && <div className="mt-3 p-3 bg-slate-50 rounded monospace">{value}</div>}
      <div className="mt-3 flex gap-2">
        <button className="text-xs px-2 py-1 border rounded" onClick={createShare} disabled={locked}>Create link</button>
      </div>
    </div>
  )
}