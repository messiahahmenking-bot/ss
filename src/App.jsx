import React, { useEffect, useState } from 'react'
import LoginGate from './components/LoginGate'
import Vault from './components/Vault'
import api from './lib/api'

export default function App(){
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    // attempt local session restore
    api.get('/api/auth/me').then(r=> setUser(r.data.user)).catch(()=>{}).finally(()=>setLoading(false))
  },[])

  if(loading) return <div className="p-8">Loading…</div>
  if(!user) return <LoginGate onAuth={(u)=>setUser(u)} />
  return <Vault user={user} onSignOut={()=>{ setUser(null); api.post('/api/auth/signout') }} />
}