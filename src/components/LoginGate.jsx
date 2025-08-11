import React, {useState} from 'react'
import api from '../lib/api'

export default function LoginGate({onAuth}){
  const [pass, setPass] = useState('')
  const [error, setError] = useState(null)
  const [warn, setWarn] = useState(null)

  async function handleSubmit(e){
    e.preventDefault(); setError(null); setWarn(null)
    try{
      const res = await api.post('/api/auth/signin',{password:pass})
      onAuth(res.data.user)
    }catch(err){
      if(err.response && err.response.data){
        const d = err.response.data
        if(d.warn) setWarn(d.warn)
        if(d.message) setError(d.message)
      }else setError('Unknown error')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-2">SecretShare — Member Login</h2>
        <p className="text-xs mb-4 opacity-70">Enter your member password to unlock your vault.</p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Member Password" className="w-full border rounded px-3 py-2" />
          {warn && <div className="text-yellow-700 text-sm">{warn}</div>}
          {error && <div className="text-red-700 text-sm">{error}</div>}
          <div className="flex justify-end">
            <button className="bg-indigo-600 text-white px-4 py-2 rounded">Unlock</button>
          </div>
        </form>
      </div>
    </div>
  )
}