'use client'
import { useState, useEffect, useCallback } from 'react'
import { formatDistanceToNow, differenceInMinutes, format } from 'date-fns'
import {
  Plane, LogOut, Plus, Trash2, Bell, X, Users, Settings,
  LayoutDashboard, ChevronDown, Eye, EyeOff, AlertTriangle,
  Clock, CheckCircle2, Building2, UserPlus, Shield, User,
  Activity, Filter, Search, MoreVertical, Zap, TrendingUp
} from 'lucide-react'

// ─── TYPES ───────────────────────────────────────────────────────
type Role = 'superadmin' | 'admin' | 'staff'
interface Agency { id: string; name: string; createdAt: string }
interface UserAccount { id: string; name: string; email: string; password: string; role: Role; agencyId: string; active: boolean; createdAt: string }
interface Booking { id: string; paxName: string; pnr: string; pcc: string; timeLimit: string; addedBy: string; agencyId: string; createdAt: string }
interface Alert { bookingId: string; sentAt: number; count: number; dismissed: boolean }

// ─── INITIAL DATA ─────────────────────────────────────────────────
const initAgencies: Agency[] = [
  { id: 'ag1', name: 'Demo Travels', createdAt: new Date().toISOString() }
]
const initUsers: UserAccount[] = [
  { id: 'su1', name: 'Seatbolt Admin', email: 'super@seatbolt.com', password: 'super123', role: 'superadmin', agencyId: '', active: true, createdAt: new Date().toISOString() },
  { id: 'u1', name: 'Agency Admin', email: 'admin@demo.com', password: 'admin123', role: 'admin', agencyId: 'ag1', active: true, createdAt: new Date().toISOString() },
  { id: 'u2', name: 'Staff One', email: 'staff1@demo.com', password: 'staff123', role: 'staff', agencyId: 'ag1', active: true, createdAt: new Date().toISOString() },
]
const initBookings: Booking[] = [
  { id: 'b1', paxName: 'MR. KARIM AHMED', pnr: 'ABC123', pcc: 'DAC1A', timeLimit: new Date(Date.now() + 55 * 60000).toISOString(), addedBy: 'u2', agencyId: 'ag1', createdAt: new Date().toISOString() },
  { id: 'b2', paxName: 'MS. SARA KHAN', pnr: 'XYZ789', pcc: 'CGP2B', timeLimit: new Date(Date.now() + 3 * 3600000).toISOString(), addedBy: 'u2', agencyId: 'ag1', createdAt: new Date().toISOString() },
  { id: 'b3', paxName: 'MR. RAHIM ALI', pnr: 'DEF456', pcc: 'DAC1A', timeLimit: new Date(Date.now() - 30 * 60000).toISOString(), addedBy: 'u1', agencyId: 'ag1', createdAt: new Date().toISOString() },
]

// ─── HELPERS ──────────────────────────────────────────────────────
function getUrgency(timeLimit: string) {
  const mins = differenceInMinutes(new Date(timeLimit), new Date())
  if (mins < 0) return 'expired'
  if (mins <= 60) return 'critical'
  if (mins <= 180) return 'warning'
  return 'safe'
}

function timeLabel(timeLimit: string) {
  const mins = differenceInMinutes(new Date(timeLimit), new Date())
  if (mins < 0) return 'Expired'
  if (mins < 60) return `${mins}m left`
  const hrs = Math.floor(mins / 60)
  const rem = mins % 60
  return `${hrs}h ${rem}m left`
}

// ─── COMPONENTS ───────────────────────────────────────────────────

function Badge({ type }: { type: string }) {
  const map: Record<string, { label: string; color: string }> = {
    expired: { label: 'Expired', color: '#ef444420' },
    critical: { label: 'Critical', color: '#ef444420' },
    warning: { label: 'Urgent', color: '#f59e0b20' },
    safe: { label: 'Active', color: '#10b98120' },
  }
  const textMap: Record<string, string> = {
    expired: '#ef4444', critical: '#ef4444', warning: '#f59e0b', safe: '#10b981'
  }
  const m = map[type] || map.safe
  return (
    <span style={{
      background: m.color, color: textMap[type], padding: '3px 10px',
      borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: 0.5
    }}>{m.label}</span>
  )
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 16, padding: '20px 24px', display: 'flex',
      alignItems: 'center', gap: 16, flex: 1, minWidth: 160
    }}>
      <div style={{ background: color + '22', borderRadius: 12, padding: 12, color }}>{icon}</div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text)' }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
      </div>
    </div>
  )
}

// ─── LOGIN ────────────────────────────────────────────────────────
function LoginPage({ onLogin }: { onLogin: (u: UserAccount) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [users] = useState<UserAccount[]>(() => {
    try { return JSON.parse(localStorage.getItem('sb_users') || 'null') || initUsers } catch { return initUsers }
  })

  const handleLogin = () => {
    const u = users.find(x => x.email === email && x.password === password && x.active)
    if (!u) return setError('Invalid email or password')
    onLogin(u)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at 60% 20%, #1e3a5f33 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, #3b82f622 0%, transparent 50%), var(--bg)'
    }}>
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 24, padding: '48px 40px', width: '100%', maxWidth: 420,
        boxShadow: '0 25px 60px #00000060'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px', boxShadow: '0 8px 24px #3b82f640'
          }}>
            <Zap size={32} color="white" />
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>Seatbolt</div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 6 }}>Travel Booking Manager</div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, color: 'var(--text-sub)', fontWeight: 500 }}>Email</label>
          <input value={email} onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            style={{
              width: '100%', marginTop: 6, padding: '12px 16px',
              background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 12, color: 'var(--text)', fontSize: 14, outline: 'none'
            }} />
        </div>
        <div style={{ marginBottom: 24, position: 'relative' }}>
          <label style={{ fontSize: 13, color: 'var(--text-sub)', fontWeight: 500 }}>Password</label>
          <input value={password} onChange={e => setPassword(e.target.value)}
            type={showPass ? 'text' : 'password'} placeholder="••••••••"
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            style={{
              width: '100%', marginTop: 6, padding: '12px 44px 12px 16px',
              background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 12, color: 'var(--text)', fontSize: 14, outline: 'none'
            }} />
          <button onClick={() => setShowPass(!showPass)} style={{
            position: 'absolute', right: 14, top: 38, background: 'none',
            border: 'none', color: 'var(--text-muted)', cursor: 'pointer'
          }}>{showPass ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </div>
        {error && <div style={{ color: '#ef4444', fontSize: 13, marginBottom: 16, textAlign: 'center' }}>{error}</div>}
        <button onClick={handleLogin} style={{
          width: '100%', padding: '14px', borderRadius: 12, border: 'none',
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
          color: 'white', fontSize: 15, fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 4px 20px #3b82f640'
        }}>Sign In</button>

        <div style={{ marginTop: 24, padding: 16, background: 'var(--bg)', borderRadius: 12, fontSize: 12, color: 'var(--text-muted)' }}>
          <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--text-sub)' }}>Demo Accounts:</div>
          <div>super@seatbolt.com / super123</div>
          <div>admin@demo.com / admin123</div>
          <div>staff1@demo.com / staff123</div>
        </div>
      </div>
    </div>
  )
}

// ─── ALERT POPUP ──────────────────────────────────────────────────
function AlertPopup({ booking, onDismiss }: { booking: Booking; onDismiss: () => void }) {
  const mins = differenceInMinutes(new Date(booking.timeLimit), new Date())
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#00000080', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        background: 'var(--bg-card)', border: '2px solid #ef4444',
        borderRadius: 20, padding: 32, maxWidth: 420, width: '90%',
        boxShadow: '0 0 60px #ef444440', textAlign: 'center'
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: '#ef444420',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
        }}>
          <AlertTriangle size={32} color="#ef4444" />
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, color: '#ef4444', marginBottom: 8 }}>⚠️ Time Limit Alert!</div>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{booking.paxName}</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>PNR: {booking.pnr} · PCC: {booking.pcc}</div>
        <div style={{
          fontSize: 22, fontWeight: 800, color: '#ef4444', margin: '16px 0',
          padding: '12px', background: '#ef444415', borderRadius: 12
        }}>
          {mins <= 0 ? 'EXPIRED!' : `${mins} minutes left!`}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
          Deadline: {format(new Date(booking.timeLimit), 'dd MMM yyyy, hh:mm a')}
        </div>
        <button onClick={onDismiss} style={{
          padding: '12px 32px', borderRadius: 12, border: 'none',
          background: '#ef4444', color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer'
        }}>DISMISS</button>
      </div>
    </div>
  )
}

// ─── ADD BOOKING MODAL ────────────────────────────────────────────
function AddBookingModal({ onClose, onAdd }: { onClose: () => void; onAdd: (b: Partial<Booking>) => void }) {
  const [form, setForm] = useState({ paxName: '', pnr: '', pcc: '', timeLimit: '' })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const minDate = format(new Date(), "yyyy-MM-dd'T'HH:mm")

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#00000070', zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 20, padding: 32, width: '100%', maxWidth: 480,
        boxShadow: '0 20px 60px #00000060'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 18, fontWeight: 800 }}>Add New Booking</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
        </div>

        {[
          { key: 'paxName', label: 'PAX Name', placeholder: 'MR. JOHN DOE' },
          { key: 'pnr', label: 'PNR', placeholder: 'ABC123' },
          { key: 'pcc', label: 'PCC', placeholder: 'DAC1A' },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, color: 'var(--text-sub)', fontWeight: 500 }}>{f.label}</label>
            <input value={(form as any)[f.key]} onChange={e => set(f.key, e.target.value.toUpperCase())}
              placeholder={f.placeholder}
              style={{
                width: '100%', marginTop: 6, padding: '11px 14px',
                background: 'var(--bg)', border: '1px solid var(--border)',
                borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none'
              }} />
          </div>
        ))}

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 13, color: 'var(--text-sub)', fontWeight: 500 }}>Time Limit</label>
          <input type="datetime-local" value={form.timeLimit} min={minDate}
            onChange={e => set('timeLimit', e.target.value)}
            style={{
              width: '100%', marginTop: 6, padding: '11px 14px',
              background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none'
            }} />
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '12px', borderRadius: 10, border: '1px solid var(--border)',
            background: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 600
          }}>Cancel</button>
          <button onClick={() => {
            if (!form.paxName || !form.pnr || !form.pcc || !form.timeLimit) return alert('Please fill all fields')
            onAdd({ ...form, timeLimit: new Date(form.timeLimit).toISOString() })
            onClose()
          }} style={{
            flex: 1, padding: '12px', borderRadius: 10, border: 'none',
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            color: 'white', cursor: 'pointer', fontWeight: 700
          }}>Add Booking</button>
        </div>
      </div>
    </div>
  )
}

// ─── BOOKINGS TABLE ───────────────────────────────────────────────
function BookingsTable({
  bookings, users, canDelete, onDelete, currentUser
}: {
  bookings: Booking[]; users: UserAccount[]; canDelete: boolean;
  onDelete: (id: string) => void; currentUser: UserAccount
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filtered = bookings.filter(b => {
    const u = getUrgency(b.timeLimit)
    const matchSearch = b.paxName.toLowerCase().includes(search.toLowerCase()) ||
      b.pnr.toLowerCase().includes(search.toLowerCase()) ||
      b.pcc.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || u === filter || (filter === 'active' && (u === 'safe' || u === 'warning'))
    return matchSearch && matchFilter
  }).sort((a, b) => new Date(a.timeLimit).getTime() - new Date(b.timeLimit).getTime())

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown'

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search PAX, PNR, PCC..."
            style={{
              width: '100%', padding: '10px 14px 10px 36px',
              background: 'var(--bg-card2)', border: '1px solid var(--border)',
              borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none'
            }} />
        </div>
        {['all', 'critical', 'warning', 'safe', 'expired'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '8px 16px', borderRadius: 10, border: '1px solid var(--border)',
            background: filter === f ? '#3b82f6' : 'var(--bg-card2)',
            color: filter === f ? 'white' : 'var(--text-muted)',
            cursor: 'pointer', fontSize: 12, fontWeight: 600, textTransform: 'capitalize'
          }}>{f}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <Clock size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
          <div>No bookings found</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(b => {
            const u = getUrgency(b.timeLimit)
            const borderColor = u === 'critical' || u === 'expired' ? '#ef4444' : u === 'warning' ? '#f59e0b' : 'var(--border)'
            return (
              <div key={b.id} style={{
                background: 'var(--bg-card2)', border: `1px solid ${borderColor}`,
                borderRadius: 14, padding: '16px 20px',
                display: 'flex', alignItems: 'center', gap: 16,
                boxShadow: (u === 'critical' || u === 'expired') ? `0 0 20px ${borderColor}22` : 'none',
                flexWrap: 'wrap'
              }}>
                <div style={{ flex: 2, minWidth: 160 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{b.paxName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                    Added by {getUserName(b.addedBy)} · {format(new Date(b.createdAt), 'dd MMM')}
                  </div>
                </div>
                <div style={{ textAlign: 'center', minWidth: 90 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>PNR</div>
                  <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 13 }}>{b.pnr}</div>
                </div>
                <div style={{ textAlign: 'center', minWidth: 80 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>PCC</div>
                  <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 13 }}>{b.pcc}</div>
                </div>
                <div style={{ textAlign: 'center', minWidth: 140 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Time Limit</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: u === 'safe' ? 'var(--text-sub)' : u === 'warning' ? '#f59e0b' : '#ef4444' }}>
                    {format(new Date(b.timeLimit), 'dd MMM, hh:mm a')}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: u === 'safe' ? '#10b981' : u === 'warning' ? '#f59e0b' : '#ef4444' }}>
                    {timeLabel(b.timeLimit)}
                  </div>
                </div>
                <div style={{ minWidth: 80, textAlign: 'center' }}><Badge type={u} /></div>
                {canDelete && (
                  <button onClick={() => onDelete(b.id)} style={{
                    background: '#ef444420', border: '1px solid #ef444440',
                    borderRadius: 8, padding: '8px', cursor: 'pointer', color: '#ef4444'
                  }}><Trash2 size={15} /></button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── STAFF VIEW ───────────────────────────────────────────────────
function StaffDashboard({ user, bookings, users, onAdd, onDelete }: any) {
  const myBookings = bookings.filter((b: Booking) => b.addedBy === user.id)
  const critical = myBookings.filter((b: Booking) => getUrgency(b.timeLimit) === 'critical').length
  const active = myBookings.filter((b: Booking) => ['safe', 'warning'].includes(getUrgency(b.timeLimit))).length
  const expired = myBookings.filter((b: Booking) => getUrgency(b.timeLimit) === 'expired').length

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 800 }}>My Bookings</div>
        <div style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 4 }}>Manage your ticket time limits</div>
      </div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <StatCard icon={<Clock size={20} />} label="Active" value={active} color="#10b981" />
        <StatCard icon={<AlertTriangle size={20} />} label="Critical (≤1hr)" value={critical} color="#ef4444" />
        <StatCard icon={<CheckCircle2 size={20} />} label="Expired Today" value={expired} color="#64748b" />
      </div>
      <BookingsTable bookings={myBookings} users={users} canDelete={true} onDelete={onDelete} currentUser={user} />
    </div>
  )
}

// ─── ADMIN VIEW ───────────────────────────────────────────────────
function AdminDashboard({ user, bookings, users, agencies, onAdd, onDelete, onAddUser, onToggleUser }: any) {
  const [tab, setTab] = useState<'bookings' | 'staff' | 'settings'>('bookings')
  const agencyBookings = bookings.filter((b: Booking) => b.agencyId === user.agencyId)
  const agencyStaff = users.filter((u: UserAccount) => u.agencyId === user.agencyId && u.role === 'staff')
  const critical = agencyBookings.filter((b: Booking) => getUrgency(b.timeLimit) === 'critical').length
  const active = agencyBookings.filter((b: Booking) => ['safe', 'warning'].includes(getUrgency(b.timeLimit))).length
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '' })

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        {[
          { key: 'bookings', label: 'Bookings', icon: <Plane size={15} /> },
          { key: 'staff', label: 'Staff', icon: <Users size={15} /> },
          { key: 'settings', label: 'Settings', icon: <Settings size={15} /> },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)} style={{
            padding: '9px 18px', borderRadius: 10, border: '1px solid var(--border)',
            background: tab === t.key ? '#3b82f6' : 'var(--bg-card2)',
            color: tab === t.key ? 'white' : 'var(--text-muted)',
            cursor: 'pointer', fontSize: 13, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 7
          }}>{t.icon}{t.label}</button>
        ))}
      </div>

      {tab === 'bookings' && (
        <div>
          <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
            <StatCard icon={<Plane size={20} />} label="Total Bookings" value={agencyBookings.length} color="#3b82f6" />
            <StatCard icon={<AlertTriangle size={20} />} label="Critical" value={critical} color="#ef4444" />
            <StatCard icon={<CheckCircle2 size={20} />} label="Active" value={active} color="#10b981" />
            <StatCard icon={<Users size={20} />} label="Staff Count" value={agencyStaff.length} color="#6366f1" />
          </div>
          <BookingsTable bookings={agencyBookings} users={users} canDelete={true} onDelete={onDelete} currentUser={user} />
        </div>
      )}

      {tab === 'staff' && (
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>Staff Accounts</div>
          <div style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text-sub)' }}>Add New Staff</div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[{ k: 'name', p: 'Full Name' }, { k: 'email', p: 'Email' }, { k: 'password', p: 'Password' }].map(f => (
                <input key={f.k} placeholder={f.p} value={(newUser as any)[f.k]}
                  onChange={e => setNewUser(n => ({ ...n, [f.k]: e.target.value }))}
                  style={{
                    flex: 1, minWidth: 140, padding: '10px 14px',
                    background: 'var(--bg)', border: '1px solid var(--border)',
                    borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none'
                  }} />
              ))}
              <button onClick={() => {
                if (!newUser.name || !newUser.email || !newUser.password) return
                onAddUser({ ...newUser, role: 'staff', agencyId: user.agencyId })
                setNewUser({ name: '', email: '', password: '' })
              }} style={{
                padding: '10px 20px', borderRadius: 10, border: 'none',
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                display: 'flex', alignItems: 'center', gap: 6
              }}><UserPlus size={15} /> Add</button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {agencyStaff.map((s: UserAccount) => (
              <div key={s.id} style={{
                background: 'var(--bg-card2)', border: '1px solid var(--border)',
                borderRadius: 12, padding: '16px 20px', display: 'flex',
                alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, fontWeight: 700
                  }}>{s.name[0]}</div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.email}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{
                    padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: s.active ? '#10b98120' : '#ef444420',
                    color: s.active ? '#10b981' : '#ef4444'
                  }}>{s.active ? 'Active' : 'Inactive'}</span>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {bookings.filter((b: Booking) => b.addedBy === s.id).length} bookings
                  </div>
                  <button onClick={() => onToggleUser(s.id)} style={{
                    padding: '6px 14px', borderRadius: 8, border: '1px solid var(--border)',
                    background: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12
                  }}>{s.active ? 'Deactivate' : 'Activate'}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div style={{ maxWidth: 500 }}>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>My Account</div>
          <div style={{
            background: 'var(--bg-card2)', border: '1px solid var(--border)',
            borderRadius: 16, padding: 24
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, fontWeight: 800
              }}>{user.name[0]}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{user.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{user.email}</div>
                <div style={{ fontSize: 11, color: '#3b82f6', fontWeight: 600, marginTop: 3, textTransform: 'uppercase' }}>{user.role}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── SUPER ADMIN VIEW ─────────────────────────────────────────────
function SuperAdminDashboard({ user, bookings, users, agencies, onAddAgency, onAddUser, onToggleUser, onDelete }: any) {
  const [tab, setTab] = useState<'overview' | 'agencies' | 'users'>('overview')
  const [newAgency, setNewAgency] = useState({ name: '', adminName: '', adminEmail: '', adminPass: '' })

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
        {[
          { key: 'overview', label: 'Overview', icon: <TrendingUp size={15} /> },
          { key: 'agencies', label: 'Agencies', icon: <Building2 size={15} /> },
          { key: 'users', label: 'All Users', icon: <Users size={15} /> },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)} style={{
            padding: '9px 18px', borderRadius: 10, border: '1px solid var(--border)',
            background: tab === t.key ? '#6366f1' : 'var(--bg-card2)',
            color: tab === t.key ? 'white' : 'var(--text-muted)',
            cursor: 'pointer', fontSize: 13, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 7
          }}>{t.icon}{t.label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div>
          <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
            <StatCard icon={<Building2 size={20} />} label="Total Agencies" value={agencies.length} color="#6366f1" />
            <StatCard icon={<Users size={20} />} label="Total Users" value={users.filter((u: UserAccount) => u.role !== 'superadmin').length} color="#3b82f6" />
            <StatCard icon={<Plane size={20} />} label="Total Bookings" value={bookings.length} color="#10b981" />
            <StatCard icon={<AlertTriangle size={20} />} label="Critical Now" value={bookings.filter((b: Booking) => getUrgency(b.timeLimit) === 'critical').length} color="#ef4444" />
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>All Agencies</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {agencies.map((ag: Agency) => {
              const agBookings = bookings.filter((b: Booking) => b.agencyId === ag.id)
              const agStaff = users.filter((u: UserAccount) => u.agencyId === ag.id)
              const agCritical = agBookings.filter((b: Booking) => getUrgency(b.timeLimit) === 'critical').length
              return (
                <div key={ag.id} style={{
                  background: 'var(--bg-card2)', border: '1px solid var(--border)',
                  borderRadius: 14, padding: '18px 24px', display: 'flex',
                  alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800
                    }}>{ag.name[0]}</div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{ag.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Created {format(new Date(ag.createdAt), 'dd MMM yyyy')}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 20 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 800 }}>{agBookings.length}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Bookings</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 800 }}>{agStaff.length}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Staff</div>
                    </div>
                    {agCritical > 0 && (
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 20, fontWeight: 800, color: '#ef4444' }}>{agCritical}</div>
                        <div style={{ fontSize: 11, color: '#ef4444' }}>Critical</div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'agencies' && (
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>Add New Agency</div>
          <div style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[
                { k: 'name', p: 'Agency Name' },
                { k: 'adminName', p: 'Admin Full Name' },
                { k: 'adminEmail', p: 'Admin Email' },
                { k: 'adminPass', p: 'Admin Password' }
              ].map(f => (
                <input key={f.k} placeholder={f.p} value={(newAgency as any)[f.k]}
                  onChange={e => setNewAgency(n => ({ ...n, [f.k]: e.target.value }))}
                  style={{
                    flex: 1, minWidth: 180, padding: '10px 14px',
                    background: 'var(--bg)', border: '1px solid var(--border)',
                    borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none'
                  }} />
              ))}
              <button onClick={() => {
                if (!newAgency.name || !newAgency.adminEmail || !newAgency.adminPass) return
                onAddAgency(newAgency)
                setNewAgency({ name: '', adminName: '', adminEmail: '', adminPass: '' })
              }} style={{
                padding: '10px 24px', borderRadius: 10, border: 'none',
                background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                display: 'flex', alignItems: 'center', gap: 6
              }}><Plus size={15} /> Create Agency</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>All Users</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {users.filter((u: UserAccount) => u.role !== 'superadmin').map((u: UserAccount) => {
              const ag = agencies.find((a: Agency) => a.id === u.agencyId)
              return (
                <div key={u.id} style={{
                  background: 'var(--bg-card2)', border: '1px solid var(--border)',
                  borderRadius: 12, padding: '14px 20px', display: 'flex',
                  alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: u.role === 'admin' ? 'linear-gradient(135deg, #6366f1, #3b82f6)' : 'linear-gradient(135deg, #3b82f6, #10b981)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700
                    }}>{u.name[0]}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email} · {ag?.name}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: u.role === 'admin' ? '#6366f120' : '#3b82f620',
                      color: u.role === 'admin' ? '#6366f1' : '#3b82f6', textTransform: 'uppercase'
                    }}>{u.role}</span>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: u.active ? '#10b98120' : '#ef444420',
                      color: u.active ? '#10b981' : '#ef4444'
                    }}>{u.active ? 'Active' : 'Inactive'}</span>
                    <button onClick={() => onToggleUser(u.id)} style={{
                      padding: '5px 12px', borderRadius: 8, border: '1px solid var(--border)',
                      background: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 11
                    }}>{u.active ? 'Deactivate' : 'Activate'}</button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── MAIN APP ─────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null)
  const [agencies, setAgencies] = useState<Agency[]>(() => {
    try { return JSON.parse(localStorage.getItem('sb_agencies') || 'null') || initAgencies } catch { return initAgencies }
  })
  const [users, setUsers] = useState<UserAccount[]>(() => {
    try { return JSON.parse(localStorage.getItem('sb_users') || 'null') || initUsers } catch { return initUsers }
  })
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try { return JSON.parse(localStorage.getItem('sb_bookings') || 'null') || initBookings } catch { return initBookings }
  })
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [activeAlert, setActiveAlert] = useState<Booking | null>(null)
  const [showAddBooking, setShowAddBooking] = useState(false)

  // Persist
  useEffect(() => { localStorage.setItem('sb_agencies', JSON.stringify(agencies)) }, [agencies])
  useEffect(() => { localStorage.setItem('sb_users', JSON.stringify(users)) }, [users])
  useEffect(() => { localStorage.setItem('sb_bookings', JSON.stringify(bookings)) }, [bookings])

  // Alert system
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'staff') return
    const interval = setInterval(() => {
      const myBookings = bookings.filter(b => b.addedBy === currentUser.id)
      for (const b of myBookings) {
        const mins = differenceInMinutes(new Date(b.timeLimit), new Date())
        if (mins < 0 || mins > 60) continue
        const existing = alerts.find(a => a.bookingId === b.id && !a.dismissed)
        if (!existing) {
          setAlerts(prev => [...prev.filter(a => a.bookingId !== b.id), { bookingId: b.id, sentAt: Date.now(), count: 1, dismissed: false }])
          setActiveAlert(b)
          break
        }
        const minsSinceLast = (Date.now() - existing.sentAt) / 60000
        const nextIn = existing.count === 1 ? 30 : 15
        if (minsSinceLast >= nextIn && existing.count < 3) {
          setAlerts(prev => prev.map(a => a.bookingId === b.id ? { ...a, sentAt: Date.now(), count: a.count + 1 } : a))
          setActiveAlert(b)
          break
        }
      }
    }, 30000)
    return () => clearInterval(interval)
  }, [currentUser, bookings, alerts])

  const handleDismiss = () => {
    if (activeAlert) {
      setAlerts(prev => prev.map(a => a.bookingId === activeAlert.id ? { ...a, dismissed: true } : a))
    }
    setActiveAlert(null)
  }

  const addBooking = (data: Partial<Booking>) => {
    const nb: Booking = {
      id: crypto.randomUUID(), paxName: data.paxName!, pnr: data.pnr!,
      pcc: data.pcc!, timeLimit: data.timeLimit!, addedBy: currentUser!.id,
      agencyId: currentUser!.agencyId || agencies[0]?.id, createdAt: new Date().toISOString()
    }
    setBookings(prev => [...prev, nb])
  }

  const deleteBooking = (id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id))
    setAlerts(prev => prev.filter(a => a.bookingId !== id))
  }

  const addAgency = (data: any) => {
    const ag: Agency = { id: crypto.randomUUID(), name: data.name, createdAt: new Date().toISOString() }
    const admin: UserAccount = {
      id: crypto.randomUUID(), name: data.adminName || data.name + ' Admin',
      email: data.adminEmail, password: data.adminPass, role: 'admin',
      agencyId: ag.id, active: true, createdAt: new Date().toISOString()
    }
    setAgencies(prev => [...prev, ag])
    setUsers(prev => [...prev, admin])
  }

  const addUser = (data: any) => {
    const nu: UserAccount = {
      id: crypto.randomUUID(), name: data.name, email: data.email,
      password: data.password, role: data.role, agencyId: data.agencyId,
      active: true, createdAt: new Date().toISOString()
    }
    setUsers(prev => [...prev, nu])
  }

  const toggleUser = (id: string) => setUsers(prev => prev.map(u => u.id === id ? { ...u, active: !u.active } : u))

  if (!currentUser) return <LoginPage onLogin={setCurrentUser} />

  const isSuperAdmin = currentUser.role === 'superadmin'
  const isAdmin = currentUser.role === 'admin'
  const isStaff = currentUser.role === 'staff'

  const myUrgentCount = isStaff
    ? bookings.filter(b => b.addedBy === currentUser.id && getUrgency(b.timeLimit) === 'critical').length
    : bookings.filter(b => b.agencyId === currentUser.agencyId && getUrgency(b.timeLimit) === 'critical').length

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* SIDEBAR */}
      <div style={{
        width: 220, background: 'var(--bg-card)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0
      }}>
        <div style={{ padding: '0 20px 24px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}><Zap size={18} color="white" /></div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>Seatbolt</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
                {currentUser.role}
              </div>
            </div>
          </div>
        </div>

        <div style={{ flex: 1, padding: '20px 12px' }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, padding: '0 8px', marginBottom: 8, textTransform: 'uppercase' }}>Menu</div>

          {!isSuperAdmin && (
            <button onClick={() => setShowAddBooking(true)} style={{
              width: '100%', padding: '10px 12px', borderRadius: 10, border: 'none',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: 13,
              display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8
            }}><Plus size={16} /> Add Booking</button>
          )}

          {myUrgentCount > 0 && (
            <div style={{
              padding: '10px 12px', borderRadius: 10, background: '#ef444415',
              border: '1px solid #ef444430', marginBottom: 8,
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <AlertTriangle size={15} color="#ef4444" />
              <span style={{ fontSize: 12, color: '#ef4444', fontWeight: 600 }}>{myUrgentCount} Critical</span>
            </div>
          )}
        </div>

        <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px', marginBottom: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, flexShrink: 0
            }}>{currentUser.name[0]}</div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{currentUser.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{currentUser.role}</div>
            </div>
          </div>
          <button onClick={() => setCurrentUser(null)} style={{
            width: '100%', padding: '9px', borderRadius: 10,
            border: '1px solid var(--border)', background: 'none',
            color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
          }}><LogOut size={14} /> Sign Out</button>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ marginBottom: 32 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>
              Welcome back, {currentUser.name.split(' ')[0]} 👋
            </div>
          </div>

          {isStaff && <StaffDashboard user={currentUser} bookings={bookings} users={users} onAdd={addBooking} onDelete={deleteBooking} />}
          {isAdmin && <AdminDashboard user={currentUser} bookings={bookings} users={users} agencies={agencies} onAdd={addBooking} onDelete={deleteBooking} onAddUser={addUser} onToggleUser={toggleUser} />}
          {isSuperAdmin && <SuperAdminDashboard user={currentUser} bookings={bookings} users={users} agencies={agencies} onAddAgency={addAgency} onAddUser={addUser} onToggleUser={toggleUser} onDelete={deleteBooking} />}
        </div>
      </div>

      {showAddBooking && <AddBookingModal onClose={() => setShowAddBooking(false)} onAdd={addBooking} />}
      {activeAlert && <AlertPopup booking={activeAlert} onDismiss={handleDismiss} />}
    </div>
  )
}
