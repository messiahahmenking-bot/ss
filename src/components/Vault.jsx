import React, {useEffect, useState} from 'react'
import api from '../lib/api'
import SecretCard from './SecretCard'

export default function Vault({user}){
  const [secrets, setSecrets] = useState([])
  const [activity, setActivity] = useState([])

  useEffect(()=>{ refresh() },[])
  async function refresh(){
    const r = await api.get('/api/secrets')
    setSecrets(r.data.secrets)
    setActivity(r.data.activity || [])
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <header className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">SecretShare</h1>
        <div className="text-sm opacity-80">Signed in as {user.email || user.id}</div>
      </header>

      <div className="grid grid-cols-12 gap-6">
        <main className="col-span-8 bg-white rounded-xl p-4 shadow">
          <div className="mb-4">
            <button className="bg-indigo-600 text-white px-3 py-2 rounded" onClick={refresh}>Refresh</button>
          </div>
          <div className="space-y-3">
            {secrets.map(s => <SecretCard key={s.id} secret={s} onChange={refresh} />)}
            {secrets.length===0 && <div className="p-6 text-center opacity-70">Your vault is empty — create your first secret.</div>}
          </div>
        </main>

        <aside className="col-span-4 space-y-4">
          <div className="bg-white p-4 rounded-xl shadow">
            <div className="text-sm font-medium">Activity</div>
            <div className="mt-2 text-xs opacity-70 max-h-[40vh] overflow-auto">
              {activity.map(a=> <div key={a.id} className="p-2 border-b">{a.text} <div className="text-[11px] opacity-60">{new Date(a.at).toLocaleString()}</div></div>)}
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow text-xs">
            <div className="font-medium">Security Tips</div>
            <ul className="mt-2 list-disc pl-4">
              <li>Enable per-secret passphrases for highest protection.</li>
              <li>Use annual billing to reduce churn.</li>
              <li>Enable 2FA in settings (coming soon).</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}