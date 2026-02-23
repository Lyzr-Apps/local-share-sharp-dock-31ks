'use client'

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { callAIAgent, type AIAgentResponse } from '@/lib/aiAgent'
import { FiHome, FiFolder, FiUsers, FiFileText, FiUserCheck, FiMessageSquare, FiSearch, FiPlus, FiUpload, FiShare2, FiTrash2, FiX, FiChevronLeft, FiChevronRight, FiDownload, FiEye, FiLock, FiEdit2, FiCalendar, FiFilter, FiMoreVertical, FiSend, FiMenu, FiImage, FiClock, FiShield, FiCheck, FiAlertCircle, FiChevronDown, FiGrid, FiList, FiArrowLeft } from 'react-icons/fi'

// ── Constants ──
const AGENT_ID = '699c2d21225ba863a7b10627'

// ── Types ──
type ViewType = 'dashboard' | 'folders' | 'folder-detail' | 'shared' | 'logs' | 'users' | 'assistant'

interface FolderItem {
  id: string
  name: string
  description: string
  coverGradient: string
  imageCount: number
  sharedWith: string[]
  lastModified: string
  createdAt: string
}

interface ImageItem {
  id: string
  name: string
  folderId: string
  size: string
  dimensions: string
  uploadedAt: string
  gradient: string
}

interface LogEntry {
  id: string
  userId: string
  userName: string
  action: 'Viewed' | 'Downloaded' | 'Uploaded'
  fileName: string
  folderName: string
  timestamp: string
  ipAddress: string
}

interface UserItem {
  id: string
  name: string
  email: string
  initials: string
  color: string
  permissions: { folderId: string; folderName: string; level: 'View' | 'Download' | 'Upload' }[]
  lastActive: string
  status: 'active' | 'inactive'
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  results?: { name: string; type: string; details: string }[]
  suggestion?: string
  timestamp: string
}

interface VaultResultItem {
  name: string
  type: string
  details: string
}

// ── Mock Data Generators ──
const GRADIENTS = [
  'from-zinc-700 to-zinc-900',
  'from-neutral-600 to-neutral-800',
  'from-stone-600 to-stone-800',
  'from-gray-600 to-gray-800',
  'from-zinc-600 to-zinc-800',
  'from-neutral-700 to-neutral-900',
  'from-stone-700 to-stone-900',
  'from-gray-700 to-gray-900',
]

const USER_COLORS = [
  'bg-zinc-500', 'bg-neutral-500', 'bg-stone-500', 'bg-gray-400',
  'bg-zinc-600', 'bg-neutral-600', 'bg-stone-600', 'bg-gray-500',
]

function createMockFolders(): FolderItem[] {
  return [
    { id: 'f1', name: 'Product Shots', description: 'Official product photography for Q4 campaign', coverGradient: GRADIENTS[0], imageCount: 24, sharedWith: ['AS', 'JM', 'RK'], lastModified: '2026-02-21', createdAt: '2025-11-03' },
    { id: 'f2', name: 'Client Contracts', description: 'Signed agreements and NDA scans', coverGradient: GRADIENTS[1], imageCount: 8, sharedWith: ['LW'], lastModified: '2026-02-19', createdAt: '2025-09-14' },
    { id: 'f3', name: 'Brand Assets', description: 'Logos, icons, and brand guidelines', coverGradient: GRADIENTS[2], imageCount: 36, sharedWith: ['AS', 'TN', 'JM'], lastModified: '2026-02-18', createdAt: '2025-06-22' },
    { id: 'f4', name: 'Event Photos', description: 'Annual conference 2026 documentation', coverGradient: GRADIENTS[3], imageCount: 52, sharedWith: ['RK', 'TN'], lastModified: '2026-02-15', createdAt: '2026-01-10' },
    { id: 'f5', name: 'ID Scans', description: 'Employee identification documents', coverGradient: GRADIENTS[4], imageCount: 12, sharedWith: [], lastModified: '2026-02-10', createdAt: '2025-08-01' },
    { id: 'f6', name: 'Architecture Plans', description: 'Office layout and renovation blueprints', coverGradient: GRADIENTS[5], imageCount: 6, sharedWith: ['LW', 'AS'], lastModified: '2026-02-08', createdAt: '2025-12-05' },
    { id: 'f7', name: 'Marketing Materials', description: 'Brochures, flyers, and digital ads', coverGradient: GRADIENTS[6], imageCount: 19, sharedWith: ['JM', 'TN', 'RK'], lastModified: '2026-02-05', createdAt: '2025-10-18' },
  ]
}

function createMockImages(): ImageItem[] {
  const imgs: ImageItem[] = []
  const names = [
    ['hero-banner.png', 'product-front.jpg', 'product-side.jpg', 'lifestyle-1.png', 'macro-detail.jpg', 'packaging.png'],
    ['nda-acme-corp.pdf', 'contract-globex.pdf', 'agreement-initech.pdf'],
    ['logo-dark.svg', 'logo-light.svg', 'icon-set.png', 'color-palette.png', 'typography-guide.pdf', 'brand-book.pdf'],
    ['keynote-stage.jpg', 'panel-discussion.jpg', 'networking-1.jpg', 'booth-setup.jpg', 'award-ceremony.jpg'],
    ['id-001.jpg', 'id-002.jpg', 'id-003.jpg'],
    ['floor-plan.dwg', 'elevation-north.png'],
    ['brochure-v3.pdf', 'digital-ad-300x250.png', 'banner-1200x628.jpg', 'flyer-a4.pdf'],
  ]
  const folderIds = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7']
  const sizes = ['1.2 MB', '3.4 MB', '820 KB', '2.1 MB', '4.7 MB', '560 KB', '1.8 MB', '990 KB']
  const dims = ['1920x1080', '3840x2160', '1200x800', '2400x1600', '800x600', '1080x1080']
  let idx = 0
  folderIds.forEach((fid, fi) => {
    names[fi].forEach((n) => {
      imgs.push({
        id: `img-${idx}`,
        name: n,
        folderId: fid,
        size: sizes[idx % sizes.length],
        dimensions: dims[idx % dims.length],
        uploadedAt: `2026-02-${String(Math.max(1, 23 - idx)).padStart(2, '0')}`,
        gradient: GRADIENTS[idx % GRADIENTS.length],
      })
      idx++
    })
  })
  return imgs
}

function createMockLogs(): LogEntry[] {
  const actions: ('Viewed' | 'Downloaded' | 'Uploaded')[] = ['Viewed', 'Downloaded', 'Uploaded']
  const users = [
    { id: 'u1', name: 'Alice Shaw' },
    { id: 'u2', name: 'James Morton' },
    { id: 'u3', name: 'Rina Kapoor' },
    { id: 'u4', name: 'Tom Nguyen' },
    { id: 'u5', name: 'Laura Webb' },
  ]
  const files = ['hero-banner.png', 'nda-acme-corp.pdf', 'logo-dark.svg', 'keynote-stage.jpg', 'brochure-v3.pdf', 'product-front.jpg', 'contract-globex.pdf', 'icon-set.png']
  const folders = ['Product Shots', 'Client Contracts', 'Brand Assets', 'Event Photos', 'Marketing Materials']
  const ips = ['192.168.1.42', '10.0.0.15', '172.16.0.88', '192.168.1.100', '10.0.0.23']
  const logs: LogEntry[] = []
  for (let i = 0; i < 25; i++) {
    const u = users[i % users.length]
    logs.push({
      id: `log-${i}`,
      userId: u.id,
      userName: u.name,
      action: actions[i % 3],
      fileName: files[i % files.length],
      folderName: folders[i % folders.length],
      timestamp: `2026-02-${String(Math.max(1, 23 - Math.floor(i / 3))).padStart(2, '0')} ${String(8 + (i % 12)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`,
      ipAddress: ips[i % ips.length],
    })
  }
  return logs
}

function createMockUsers(): UserItem[] {
  return [
    { id: 'u1', name: 'Alice Shaw', email: 'alice.shaw@company.com', initials: 'AS', color: USER_COLORS[0], permissions: [{ folderId: 'f1', folderName: 'Product Shots', level: 'Upload' }, { folderId: 'f3', folderName: 'Brand Assets', level: 'Download' }, { folderId: 'f6', folderName: 'Architecture Plans', level: 'View' }], lastActive: '2 hours ago', status: 'active' },
    { id: 'u2', name: 'James Morton', email: 'james.morton@company.com', initials: 'JM', color: USER_COLORS[1], permissions: [{ folderId: 'f1', folderName: 'Product Shots', level: 'View' }, { folderId: 'f3', folderName: 'Brand Assets', level: 'Upload' }, { folderId: 'f7', folderName: 'Marketing Materials', level: 'Download' }], lastActive: '5 hours ago', status: 'active' },
    { id: 'u3', name: 'Rina Kapoor', email: 'rina.kapoor@company.com', initials: 'RK', color: USER_COLORS[2], permissions: [{ folderId: 'f1', folderName: 'Product Shots', level: 'Download' }, { folderId: 'f4', folderName: 'Event Photos', level: 'Upload' }, { folderId: 'f7', folderName: 'Marketing Materials', level: 'View' }], lastActive: '1 day ago', status: 'active' },
    { id: 'u4', name: 'Tom Nguyen', email: 'tom.nguyen@company.com', initials: 'TN', color: USER_COLORS[3], permissions: [{ folderId: 'f3', folderName: 'Brand Assets', level: 'View' }, { folderId: 'f4', folderName: 'Event Photos', level: 'Download' }, { folderId: 'f7', folderName: 'Marketing Materials', level: 'Upload' }], lastActive: '3 days ago', status: 'inactive' },
    { id: 'u5', name: 'Laura Webb', email: 'laura.webb@company.com', initials: 'LW', color: USER_COLORS[4], permissions: [{ folderId: 'f2', folderName: 'Client Contracts', level: 'Download' }, { folderId: 'f6', folderName: 'Architecture Plans', level: 'View' }], lastActive: '12 hours ago', status: 'active' },
    { id: 'u6', name: 'David Park', email: 'david.park@company.com', initials: 'DP', color: USER_COLORS[5], permissions: [{ folderId: 'f1', folderName: 'Product Shots', level: 'View' }], lastActive: '1 week ago', status: 'inactive' },
  ]
}

// ── Markdown Renderer ──
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ── ErrorBoundary ──
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-sm text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Sidebar Nav Item ──
function NavItem({ icon, label, active, collapsed, onClick }: { icon: React.ReactNode; label: string; active: boolean; collapsed: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm tracking-wide transition-colors duration-150 ${active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'}`}
    >
      <span className="flex-shrink-0 text-base">{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
    </button>
  )
}

// ── Avatar Chip ──
function AvatarChip({ initials, color, size = 'sm' }: { initials: string; color?: string; size?: 'sm' | 'md' }) {
  const s = size === 'sm' ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 text-xs'
  return (
    <span className={`inline-flex items-center justify-center rounded-full ${color ?? 'bg-zinc-600'} text-white font-medium ${s}`}>
      {initials}
    </span>
  )
}

// ── Badge ──
function Badge({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'destructive' | 'outline' | 'secondary' }) {
  const styles: Record<string, string> = {
    default: 'bg-accent text-accent-foreground',
    destructive: 'bg-destructive text-destructive-foreground',
    outline: 'border border-border text-muted-foreground bg-transparent',
    secondary: 'bg-secondary text-secondary-foreground',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-medium tracking-wide ${styles[variant]}`}>
      {children}
    </span>
  )
}

// ── Stat Card ──
function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-card border border-border rounded-sm p-4 flex items-center gap-4">
      <div className="flex items-center justify-center w-10 h-10 bg-secondary rounded-sm text-muted-foreground">{icon}</div>
      <div>
        <p className="text-2xl font-semibold tracking-wide text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground tracking-wide uppercase">{label}</p>
      </div>
    </div>
  )
}

// ── Modal Wrapper ──
function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-popover border border-border rounded-sm p-6 ${wide ? 'w-full max-w-2xl' : 'w-full max-w-md'} max-h-[85vh] overflow-y-auto`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold tracking-wide">{title}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Close modal"><FiX className="w-5 h-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── Sample Data Toggle ──
function SampleToggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none" aria-label="Toggle sample data">
      <span className="text-xs text-muted-foreground tracking-wide">Sample Data</span>
      <div className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${enabled ? 'bg-primary' : 'bg-muted'}`} onClick={() => onChange(!enabled)}>
        <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform duration-200 ${enabled ? 'translate-x-4 bg-primary-foreground' : 'translate-x-0 bg-muted-foreground'}`} />
      </div>
    </label>
  )
}

// ── Action Icon ──
function getActionIcon(action: string) {
  if (action === 'Viewed') return <FiEye className="w-3.5 h-3.5" />
  if (action === 'Downloaded') return <FiDownload className="w-3.5 h-3.5" />
  return <FiUpload className="w-3.5 h-3.5" />
}

// ── Type Badge Icon ──
function getTypeBadge(type: string) {
  if (type === 'image') return <FiImage className="w-3 h-3" />
  if (type === 'folder') return <FiFolder className="w-3 h-3" />
  if (type === 'log_entry') return <FiFileText className="w-3 h-3" />
  if (type === 'user') return <FiUsers className="w-3 h-3" />
  return <FiAlertCircle className="w-3 h-3" />
}

// ─────────────────────────────────────────────
// ──              MAIN PAGE                  ──
// ─────────────────────────────────────────────

export default function Page() {
  // ── State ──
  const [activeView, setActiveView] = useState<ViewType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleData, setSampleData] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Data
  const [folders] = useState<FolderItem[]>(createMockFolders)
  const [images] = useState<ImageItem[]>(createMockImages)
  const [accessLogs] = useState<LogEntry[]>(createMockLogs)
  const [users] = useState<UserItem[]>(createMockUsers)

  // Selection / Detail
  const [selectedFolder, setSelectedFolder] = useState<FolderItem | null>(null)
  const [lightboxImage, setLightboxImage] = useState<ImageItem | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  // Modals
  const [showShareModal, setShowShareModal] = useState(false)
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [editingUser, setEditingUser] = useState<UserItem | null>(null)

  // Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Logs pagination
  const [logPage, setLogPage] = useState(1)
  const [logActionFilter, setLogActionFilter] = useState<string>('All')
  const [logUserFilter, setLogUserFilter] = useState<string>('All')
  const LOGS_PER_PAGE = 10

  // Folder detail sort
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size'>('date')

  // Agent status
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Mini chat state
  const [miniChatInput, setMiniChatInput] = useState('')

  // Displayed data based on sample toggle
  const displayedFolders = sampleData ? folders : []
  const displayedImages = sampleData ? images : []
  const displayedLogs = sampleData ? accessLogs : []
  const displayedUsers = sampleData ? users : []

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, chatLoading])

  // ── Chat Handler ──
  const sendChatMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim()) return
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: messageText.trim(),
      timestamp: new Date().toLocaleTimeString(),
    }
    setChatMessages(prev => [...prev, userMsg])
    setChatLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(messageText.trim(), AGENT_ID)
      let answer = ''
      let results: VaultResultItem[] = []
      let suggestion = ''

      if (result?.success) {
        const data = result?.response?.result
        answer = data?.answer || data?.text || result?.response?.message || ''
        results = Array.isArray(data?.results) ? data.results : []
        suggestion = data?.suggestion || ''
      } else {
        answer = result?.error || result?.response?.message || 'Unable to process your request.'
      }

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        role: 'assistant',
        text: answer,
        results: results.length > 0 ? results : undefined,
        suggestion: suggestion || undefined,
        timestamp: new Date().toLocaleTimeString(),
      }
      setChatMessages(prev => [...prev, assistantMsg])
    } catch {
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-e`,
        role: 'assistant',
        text: 'A network error occurred. Please try again.',
        timestamp: new Date().toLocaleTimeString(),
      }
      setChatMessages(prev => [...prev, errorMsg])
    } finally {
      setChatLoading(false)
      setActiveAgentId(null)
    }
  }, [])

  // ── Filtered Logs ──
  const filteredLogs = useMemo(() => {
    let logs = displayedLogs
    if (logActionFilter !== 'All') logs = logs.filter(l => l.action === logActionFilter)
    if (logUserFilter !== 'All') logs = logs.filter(l => l.userName === logUserFilter)
    return logs
  }, [displayedLogs, logActionFilter, logUserFilter])

  const paginatedLogs = useMemo(() => {
    const start = (logPage - 1) * LOGS_PER_PAGE
    return filteredLogs.slice(start, start + LOGS_PER_PAGE)
  }, [filteredLogs, logPage])

  const totalLogPages = Math.max(1, Math.ceil(filteredLogs.length / LOGS_PER_PAGE))

  // ── Folder images ──
  const folderImages = useMemo(() => {
    if (!selectedFolder) return []
    let imgs = displayedImages.filter(img => img.folderId === selectedFolder.id)
    if (sortBy === 'name') imgs = [...imgs].sort((a, b) => a.name.localeCompare(b.name))
    if (sortBy === 'date') imgs = [...imgs].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
    if (sortBy === 'size') imgs = [...imgs].sort((a, b) => parseFloat(a.size) - parseFloat(b.size))
    return imgs
  }, [selectedFolder, displayedImages, sortBy])

  // ── Computed stats ──
  const todayViews = useMemo(() => displayedLogs.filter(l => l.action === 'Viewed').length, [displayedLogs])
  const todayDownloads = useMemo(() => displayedLogs.filter(l => l.action === 'Downloaded').length, [displayedLogs])
  const activeUsersCount = useMemo(() => displayedUsers.filter(u => u.status === 'active').length, [displayedUsers])

  // ── Nav items ──
  const navItems: { view: ViewType; icon: React.ReactNode; label: string }[] = [
    { view: 'dashboard', icon: <FiHome />, label: 'Dashboard' },
    { view: 'folders', icon: <FiFolder />, label: 'My Folders' },
    { view: 'shared', icon: <FiUsers />, label: 'Shared With Me' },
    { view: 'logs', icon: <FiFileText />, label: 'Access Logs' },
    { view: 'users', icon: <FiUserCheck />, label: 'Manage Users' },
    { view: 'assistant', icon: <FiMessageSquare />, label: 'Vault Assistant' },
  ]

  // ── Open Folder ──
  const openFolder = useCallback((folder: FolderItem) => {
    setSelectedFolder(folder)
    setActiveView('folder-detail')
  }, [])

  // ── Lightbox Nav ──
  const openLightbox = useCallback((img: ImageItem, index: number) => {
    setLightboxImage(img)
    setLightboxIndex(index)
  }, [])

  const lightboxPrev = useCallback(() => {
    if (folderImages.length === 0) return
    const newIndex = (lightboxIndex - 1 + folderImages.length) % folderImages.length
    setLightboxIndex(newIndex)
    setLightboxImage(folderImages[newIndex])
  }, [folderImages, lightboxIndex])

  const lightboxNext = useCallback(() => {
    if (folderImages.length === 0) return
    const newIndex = (lightboxIndex + 1) % folderImages.length
    setLightboxIndex(newIndex)
    setLightboxImage(folderImages[newIndex])
  }, [folderImages, lightboxIndex])

  // ── Unique log users for filter ──
  const logUsers = useMemo(() => {
    const names = new Set(displayedLogs.map(l => l.userName))
    return ['All', ...Array.from(names)]
  }, [displayedLogs])

  // ─────────────────────────────────────────
  // ── RENDER: Dashboard ──
  // ─────────────────────────────────────────
  function renderDashboard() {
    return (
      <div className="flex flex-col lg:flex-row gap-6 h-full">
        {/* Left: Folder grid */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold tracking-wide">Folders</h2>
            <button onClick={() => setShowCreateFolderModal(true)} className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-sm text-sm tracking-wide hover:opacity-90 transition-opacity" aria-label="Create folder">
              <FiPlus className="w-4 h-4" /> New Folder
            </button>
          </div>
          {displayedFolders.length === 0 ? (
            <div className="bg-card border border-border rounded-sm p-12 text-center">
              <FiFolder className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground text-sm mb-2">No folders yet</p>
              <p className="text-muted-foreground text-xs">Enable sample data or create a new folder to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {displayedFolders.map(folder => (
                <button key={folder.id} onClick={() => openFolder(folder)} className="bg-card border border-border rounded-sm overflow-hidden text-left hover:border-muted-foreground/40 transition-colors group" aria-label={`Open folder ${folder.name}`}>
                  <div className={`h-28 bg-gradient-to-br ${folder.coverGradient} flex items-center justify-center`}>
                    <FiFolder className="w-8 h-8 text-white/40 group-hover:text-white/60 transition-colors" />
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-sm tracking-wide truncate">{folder.name}</h3>
                      <Badge variant="outline">{folder.imageCount}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mb-2">{folder.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex -space-x-1">
                        {folder.sharedWith.slice(0, 3).map((initials, i) => (
                          <AvatarChip key={i} initials={initials} color={USER_COLORS[i % USER_COLORS.length]} />
                        ))}
                        {folder.sharedWith.length > 3 && <span className="text-[10px] text-muted-foreground ml-1.5">+{folder.sharedWith.length - 3}</span>}
                      </div>
                      <span className="text-[10px] text-muted-foreground">{folder.lastModified}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Activity feed + Mini chat */}
        <div className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-4">
          {/* Activity Feed */}
          <div className="bg-card border border-border rounded-sm flex-1 flex flex-col min-h-0">
            <div className="px-4 py-3 border-b border-border">
              <h3 className="text-sm font-medium tracking-wide">Recent Activity</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {displayedLogs.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No activity recorded</p>
              ) : (
                displayedLogs.slice(0, 15).map(log => (
                  <div key={log.id} className="flex items-start gap-2.5 py-1.5">
                    <AvatarChip initials={log.userName.split(' ').map(w => w[0]).join('')} color={USER_COLORS[parseInt(log.userId.slice(1)) % USER_COLORS.length]} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs truncate">
                        <span className="font-medium">{log.userName}</span>{' '}
                        <span className="text-muted-foreground">{log.action.toLowerCase()}</span>{' '}
                        <span className="font-medium">{log.fileName}</span>
                      </p>
                      <p className="text-[10px] text-muted-foreground">{log.timestamp}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Mini Chat */}
          <div className="bg-card border border-border rounded-sm flex flex-col" style={{ height: '220px' }}>
            <div className="px-4 py-2.5 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-medium tracking-wide flex items-center gap-2"><FiMessageSquare className="w-3.5 h-3.5" /> Assistant</h3>
              <button onClick={() => setActiveView('assistant')} className="text-[10px] text-muted-foreground hover:text-foreground transition-colors tracking-wide" aria-label="Open full chat">Open Full Chat</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {chatMessages.length === 0 && !chatLoading && (
                <p className="text-xs text-muted-foreground text-center py-4">Ask about your vault...</p>
              )}
              {chatMessages.slice(-3).map(msg => (
                <div key={msg.id} className={`text-xs ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <span className={`inline-block px-2 py-1 rounded-sm max-w-[90%] ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                    {msg.text.length > 80 ? msg.text.slice(0, 80) + '...' : msg.text}
                  </span>
                </div>
              ))}
              {chatLoading && <p className="text-xs text-muted-foreground animate-pulse">Thinking...</p>}
            </div>
            <div className="px-3 py-2 border-t border-border flex gap-2">
              <input
                type="text"
                value={miniChatInput}
                onChange={e => setMiniChatInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { sendChatMessage(miniChatInput); setMiniChatInput(''); } }}
                placeholder="Quick question..."
                className="flex-1 bg-input border border-border rounded-sm px-2 py-1 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                aria-label="Mini chat input"
              />
              <button onClick={() => { sendChatMessage(miniChatInput); setMiniChatInput(''); }} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Send mini chat message"><FiSend className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ─────────────────────────────────────────
  // ── RENDER: Folders List ──
  // ─────────────────────────────────────────
  function renderFolders() {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold tracking-wide">My Folders</h2>
          <button onClick={() => setShowCreateFolderModal(true)} className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-sm text-sm tracking-wide hover:opacity-90 transition-opacity" aria-label="Create folder"><FiPlus className="w-4 h-4" /> New Folder</button>
        </div>
        {displayedFolders.length === 0 ? (
          <div className="bg-card border border-border rounded-sm p-16 text-center">
            <FiFolder className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-1">No folders yet</p>
            <p className="text-xs text-muted-foreground">Toggle sample data to see example folders, or create a new one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayedFolders.map(folder => (
              <button key={folder.id} onClick={() => openFolder(folder)} className="bg-card border border-border rounded-sm overflow-hidden text-left hover:border-muted-foreground/40 transition-colors group" aria-label={`Open ${folder.name}`}>
                <div className={`h-32 bg-gradient-to-br ${folder.coverGradient} flex items-center justify-center relative`}>
                  <FiFolder className="w-10 h-10 text-white/30 group-hover:text-white/50 transition-colors" />
                  <div className="absolute top-2 right-2">
                    <Badge>{folder.imageCount} items</Badge>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-medium tracking-wide mb-1">{folder.name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{folder.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {folder.sharedWith.length > 0 ? (
                        <>
                          <FiUsers className="w-3 h-3 text-muted-foreground" />
                          <span className="text-[11px] text-muted-foreground">{folder.sharedWith.length} shared</span>
                        </>
                      ) : (
                        <>
                          <FiLock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-[11px] text-muted-foreground">Private</span>
                        </>
                      )}
                    </div>
                    <span className="text-[11px] text-muted-foreground">{folder.lastModified}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ─────────────────────────────────────────
  // ── RENDER: Folder Detail ──
  // ─────────────────────────────────────────
  function renderFolderDetail() {
    if (!selectedFolder) return null
    return (
      <div>
        {/* Breadcrumb & Actions */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button onClick={() => setActiveView('folders')} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Back to folders"><FiArrowLeft className="w-4 h-4" /></button>
            <span className="text-xs text-muted-foreground tracking-wide">Home</span>
            <FiChevronRight className="w-3 h-3 text-muted-foreground" />
            <span className="text-sm font-medium tracking-wide">{selectedFolder.name}</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as 'name' | 'date' | 'size')}
                className="bg-secondary border border-border rounded-sm px-2 py-1 text-xs text-foreground appearance-none pr-6 focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
                aria-label="Sort images"
              >
                <option value="date">Sort: Date</option>
                <option value="name">Sort: Name</option>
                <option value="size">Sort: Size</option>
              </select>
              <FiChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
            </div>
            <button onClick={() => setShowShareModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary text-secondary-foreground rounded-sm text-xs tracking-wide hover:bg-accent transition-colors" aria-label="Share folder"><FiShare2 className="w-3.5 h-3.5" /> Share</button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-sm text-xs tracking-wide hover:opacity-90 transition-opacity" aria-label="Upload files"><FiUpload className="w-3.5 h-3.5" /> Upload</button>
          </div>
        </div>

        {/* Upload Drop Zone */}
        <div className="border-2 border-dashed border-border rounded-sm p-6 text-center mb-6 hover:border-muted-foreground/40 transition-colors">
          <FiUpload className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground">Drag and drop files here, or click Upload above</p>
        </div>

        {/* Image Grid */}
        {folderImages.length === 0 ? (
          <div className="bg-card border border-border rounded-sm p-12 text-center">
            <FiImage className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground mb-1">No images yet</p>
            <p className="text-xs text-muted-foreground">Upload files to this folder to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {folderImages.map((img, idx) => (
              <button
                key={img.id}
                onClick={() => openLightbox(img, idx)}
                className="bg-card border border-border rounded-sm overflow-hidden text-left group hover:border-muted-foreground/40 transition-colors"
                aria-label={`View ${img.name}`}
              >
                <div className={`aspect-square bg-gradient-to-br ${img.gradient} flex items-center justify-center relative`}>
                  <FiImage className="w-6 h-6 text-white/25 group-hover:text-white/40 transition-colors" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <FiEye className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium tracking-wide truncate">{img.name}</p>
                  <p className="text-[10px] text-muted-foreground">{img.size} &middot; {img.dimensions}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ─────────────────────────────────────────
  // ── RENDER: Shared With Me ──
  // ─────────────────────────────────────────
  function renderShared() {
    const sharedFolders = displayedFolders.filter(f => f.sharedWith.length > 0)
    return (
      <div>
        <h2 className="text-lg font-semibold tracking-wide mb-4">Shared With Me</h2>
        {sharedFolders.length === 0 ? (
          <div className="bg-card border border-border rounded-sm p-12 text-center">
            <FiUsers className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground mb-1">Nothing shared yet</p>
            <p className="text-xs text-muted-foreground">When someone shares a folder with you, it will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sharedFolders.map(folder => (
              <button key={folder.id} onClick={() => openFolder(folder)} className="bg-card border border-border rounded-sm p-4 text-left hover:border-muted-foreground/40 transition-colors" aria-label={`Open shared folder ${folder.name}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${folder.coverGradient} rounded-sm flex items-center justify-center`}>
                    <FiFolder className="w-5 h-5 text-white/40" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-sm tracking-wide truncate">{folder.name}</h3>
                    <p className="text-[11px] text-muted-foreground">{folder.imageCount} items</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mb-3">{folder.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-1">
                    {folder.sharedWith.map((initials, i) => (
                      <AvatarChip key={i} initials={initials} color={USER_COLORS[i % USER_COLORS.length]} />
                    ))}
                  </div>
                  <Badge variant="outline">Shared</Badge>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ─────────────────────────────────────────
  // ── RENDER: Access Logs ──
  // ─────────────────────────────────────────
  function renderLogs() {
    return (
      <div>
        <h2 className="text-lg font-semibold tracking-wide mb-4">Access Logs</h2>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard icon={<FiEye className="w-5 h-5" />} label="Total Views" value={todayViews} />
          <StatCard icon={<FiDownload className="w-5 h-5" />} label="Total Downloads" value={todayDownloads} />
          <StatCard icon={<FiUsers className="w-5 h-5" />} label="Active Users" value={activeUsersCount} />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <FiFilter className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground tracking-wide">Filters:</span>
          </div>
          <div className="relative">
            <select value={logActionFilter} onChange={e => { setLogActionFilter(e.target.value); setLogPage(1); }} className="bg-secondary border border-border rounded-sm px-2 py-1 text-xs text-foreground appearance-none pr-6 focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer" aria-label="Filter by action">
              <option value="All">All Actions</option>
              <option value="Viewed">Viewed</option>
              <option value="Downloaded">Downloaded</option>
              <option value="Uploaded">Uploaded</option>
            </select>
            <FiChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
          </div>
          <div className="relative">
            <select value={logUserFilter} onChange={e => { setLogUserFilter(e.target.value); setLogPage(1); }} className="bg-secondary border border-border rounded-sm px-2 py-1 text-xs text-foreground appearance-none pr-6 focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer" aria-label="Filter by user">
              {logUsers.map(u => <option key={u} value={u}>{u === 'All' ? 'All Users' : u}</option>)}
            </select>
            <FiChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Table */}
        {displayedLogs.length === 0 ? (
          <div className="bg-card border border-border rounded-sm p-12 text-center">
            <FiFileText className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">No activity recorded</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-secondary text-left">
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground tracking-wide">Timestamp</th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground tracking-wide">User</th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground tracking-wide">Action</th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground tracking-wide">File / Folder</th>
                    <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground tracking-wide">IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLogs.map(log => (
                    <tr key={log.id} className="border-b border-border last:border-b-0 hover:bg-secondary/40 transition-colors">
                      <td className="px-4 py-2.5 text-xs text-muted-foreground whitespace-nowrap">{log.timestamp}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <AvatarChip initials={log.userName.split(' ').map(w => w[0]).join('')} color={USER_COLORS[parseInt(log.userId.slice(1)) % USER_COLORS.length]} />
                          <span className="text-xs">{log.userName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                          {getActionIcon(log.action)}
                          <span className="text-xs">{log.action}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs">{log.fileName}</span>
                        <span className="text-[10px] text-muted-foreground ml-1.5">in {log.folderName}</span>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground font-mono">{log.ipAddress}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <span className="text-xs text-muted-foreground">Page {logPage} of {totalLogPages} ({filteredLogs.length} entries)</span>
              <div className="flex items-center gap-1">
                <button disabled={logPage <= 1} onClick={() => setLogPage(p => p - 1)} className="px-2 py-1 bg-secondary rounded-sm text-xs disabled:opacity-40 hover:bg-accent transition-colors" aria-label="Previous page"><FiChevronLeft className="w-3.5 h-3.5" /></button>
                <button disabled={logPage >= totalLogPages} onClick={() => setLogPage(p => p + 1)} className="px-2 py-1 bg-secondary rounded-sm text-xs disabled:opacity-40 hover:bg-accent transition-colors" aria-label="Next page"><FiChevronRight className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ─────────────────────────────────────────
  // ── RENDER: Manage Users ──
  // ─────────────────────────────────────────
  function renderUsers() {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold tracking-wide">Manage Users</h2>
          <button onClick={() => setShowInviteModal(true)} className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-sm text-sm tracking-wide hover:opacity-90 transition-opacity" aria-label="Invite user"><FiPlus className="w-4 h-4" /> Invite User</button>
        </div>

        {displayedUsers.length === 0 ? (
          <div className="bg-card border border-border rounded-sm p-12 text-center">
            <FiUserCheck className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground mb-1">No users yet</p>
            <p className="text-xs text-muted-foreground">Toggle sample data or invite a user to manage permissions.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedUsers.map(user => (
              <div key={user.id} className="bg-card border border-border rounded-sm p-4 hover:border-muted-foreground/30 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AvatarChip initials={user.initials} color={user.color} size="md" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium tracking-wide">{user.name}</span>
                        <span className={`inline-block w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-green-500' : 'bg-muted-foreground'}`} />
                      </div>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setEditingUser(user)} className="flex items-center gap-1 px-2 py-1 text-xs bg-secondary rounded-sm hover:bg-accent transition-colors" aria-label={`Edit permissions for ${user.name}`}><FiEdit2 className="w-3 h-3" /> Edit</button>
                    <button className="flex items-center gap-1 px-2 py-1 text-xs bg-destructive text-destructive-foreground rounded-sm hover:opacity-90 transition-opacity" aria-label={`Revoke access for ${user.name}`}><FiTrash2 className="w-3 h-3" /> Revoke</button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] text-muted-foreground tracking-wide uppercase mr-1">Permissions:</span>
                  {user.permissions.map((perm, pi) => (
                    <Badge key={pi} variant={perm.level === 'Upload' ? 'default' : perm.level === 'Download' ? 'secondary' : 'outline'}>
                      {perm.folderName}: {perm.level}
                    </Badge>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">Last active: {user.lastActive}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ─────────────────────────────────────────
  // ── RENDER: Vault Assistant ──
  // ─────────────────────────────────────────
  function renderAssistant() {
    const suggestions = ['Show recent uploads', 'Who accessed my files today?', 'Suggest folder organization']
    return (
      <div className="flex flex-col h-full" style={{ minHeight: 'calc(100vh - 120px)' }}>
        <h2 className="text-lg font-semibold tracking-wide mb-4">Vault Assistant</h2>

        {/* Messages */}
        <div className="flex-1 bg-card border border-border rounded-sm overflow-y-auto p-4 space-y-4 mb-4">
          {chatMessages.length === 0 && !chatLoading && (
            <div className="flex flex-col items-center justify-center py-16">
              <FiShield className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground mb-1">Vault Assistant</p>
              <p className="text-xs text-muted-foreground text-center max-w-xs">Ask me about your files, access logs, shared content, or vault organization. I can help you find anything.</p>
            </div>
          )}
          {chatMessages.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'} rounded-sm px-4 py-3`}>
                {msg.role === 'assistant' ? renderMarkdown(msg.text) : <p className="text-sm">{msg.text}</p>}

                {/* Results */}
                {Array.isArray(msg.results) && msg.results.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.results.map((item, ri) => (
                      <div key={ri} className="bg-background/30 rounded-sm px-3 py-2 flex items-start gap-2">
                        <span className="mt-0.5">{getTypeBadge(item?.type ?? '')}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium">{item?.name ?? 'Unknown'}</p>
                          <p className="text-[10px] text-muted-foreground">{item?.details ?? ''}</p>
                        </div>
                        <Badge variant="outline">{item?.type ?? 'item'}</Badge>
                      </div>
                    ))}
                  </div>
                )}

                {/* Suggestion */}
                {msg.suggestion && (
                  <div className="mt-3 bg-background/20 rounded-sm px-3 py-2 border-l-2 border-muted-foreground/40">
                    <p className="text-[10px] text-muted-foreground tracking-wide uppercase mb-0.5">Suggestion</p>
                    <p className="text-xs">{msg.suggestion}</p>
                  </div>
                )}

                <p className="text-[10px] text-muted-foreground mt-2">{msg.timestamp}</p>
              </div>
            </div>
          ))}

          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-secondary rounded-sm px-4 py-3">
                <p className="text-xs text-muted-foreground">Vault Assistant is thinking<span className="animate-pulse">...</span></p>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Chips */}
        {chatMessages.length === 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {suggestions.map(s => (
              <button key={s} onClick={() => { setChatInput(s); sendChatMessage(s); }} className="px-3 py-1.5 bg-secondary rounded-sm text-xs text-secondary-foreground hover:bg-accent transition-colors tracking-wide" aria-label={`Suggest: ${s}`}>{s}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !chatLoading) {
                sendChatMessage(chatInput)
                setChatInput('')
              }
            }}
            placeholder="Ask about your vault..."
            className="flex-1 bg-input border border-border rounded-sm px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            disabled={chatLoading}
            aria-label="Chat input"
          />
          <button
            onClick={() => { sendChatMessage(chatInput); setChatInput(''); }}
            disabled={chatLoading || !chatInput.trim()}
            className="px-4 py-2.5 bg-primary text-primary-foreground rounded-sm hover:opacity-90 transition-opacity disabled:opacity-40"
            aria-label="Send message"
          >
            <FiSend className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }

  // ─────────────────────────────────────────
  // ── RENDER: Active View ──
  // ─────────────────────────────────────────
  function renderActiveView() {
    switch (activeView) {
      case 'dashboard': return renderDashboard()
      case 'folders': return renderFolders()
      case 'folder-detail': return renderFolderDetail()
      case 'shared': return renderShared()
      case 'logs': return renderLogs()
      case 'users': return renderUsers()
      case 'assistant': return renderAssistant()
      default: return renderDashboard()
    }
  }

  // ─────────────────────────────────────────
  // ── MAIN RENDER ──
  // ─────────────────────────────────────────
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans tracking-wide flex">
        {/* ── Sidebar ── */}
        <aside className={`${sidebarCollapsed ? 'w-14' : 'w-56'} flex-shrink-0 bg-[hsl(0,0%,5%)] border-r border-[hsl(0,0%,12%)] flex flex-col transition-all duration-200`}>
          {/* Logo */}
          <div className="px-3 py-4 flex items-center gap-2.5 border-b border-[hsl(0,0%,12%)]">
            <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-sm flex-shrink-0">
              <FiShield className="w-4 h-4" />
            </div>
            {!sidebarCollapsed && <span className="text-sm font-semibold tracking-wide">SecureVault</span>}
          </div>

          {/* Nav Items */}
          <nav className="flex-1 p-2 space-y-1">
            {navItems.map(item => (
              <NavItem
                key={item.view}
                icon={item.icon}
                label={item.label}
                active={activeView === item.view || (item.view === 'folders' && activeView === 'folder-detail')}
                collapsed={sidebarCollapsed}
                onClick={() => {
                  setActiveView(item.view)
                  if (item.view !== 'folder-detail') setSelectedFolder(null)
                }}
              />
            ))}
          </nav>

          {/* Agent Info */}
          <div className={`p-3 border-t border-[hsl(0,0%,12%)] ${sidebarCollapsed ? 'hidden' : ''}`}>
            <p className="text-[10px] text-muted-foreground tracking-wide uppercase mb-1.5">Agent</p>
            <div className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground'}`} />
              <span className="text-[11px] text-muted-foreground truncate">Vault Assistant</span>
            </div>
            <p className="text-[9px] text-muted-foreground mt-1 font-mono truncate">{AGENT_ID}</p>
          </div>

          {/* Collapse Toggle */}
          <button onClick={() => setSidebarCollapsed(c => !c)} className="p-3 border-t border-[hsl(0,0%,12%)] text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center" aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {sidebarCollapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
          </button>
        </aside>

        {/* ── Main Content ── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="h-14 flex items-center justify-between px-6 border-b border-border bg-card flex-shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarCollapsed(c => !c)} className="lg:hidden text-muted-foreground hover:text-foreground transition-colors" aria-label="Toggle menu"><FiMenu className="w-5 h-5" /></button>
              <div className="relative">
                <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search vault..."
                  className="bg-input border border-border rounded-sm pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground w-64 focus:outline-none focus:ring-1 focus:ring-ring"
                  aria-label="Search vault"
                />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <SampleToggle enabled={sampleData} onChange={setSampleData} />
              <AvatarChip initials="ME" color="bg-zinc-600" size="md" />
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 overflow-y-auto p-6">
            {renderActiveView()}
          </main>
        </div>

        {/* ── Lightbox Modal ── */}
        {lightboxImage && (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Image lightbox">
            {/* Close */}
            <button onClick={() => setLightboxImage(null)} className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors z-10" aria-label="Close lightbox"><FiX className="w-6 h-6" /></button>

            {/* Previous */}
            {folderImages.length > 1 && (
              <button onClick={lightboxPrev} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 rounded-sm flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-colors" aria-label="Previous image"><FiChevronLeft className="w-5 h-5" /></button>
            )}

            {/* Image Placeholder */}
            <div className="max-w-3xl w-full mx-16">
              <div className={`aspect-video bg-gradient-to-br ${lightboxImage.gradient} rounded-sm flex items-center justify-center`}>
                <FiImage className="w-16 h-16 text-white/20" />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <h3 className="text-white text-sm font-medium tracking-wide">{lightboxImage.name}</h3>
                  <p className="text-white/50 text-xs">{lightboxImage.size} &middot; {lightboxImage.dimensions} &middot; Uploaded {lightboxImage.uploadedAt}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 bg-white/10 text-white rounded-sm text-xs hover:bg-white/20 transition-colors flex items-center gap-1.5" aria-label="Download image"><FiDownload className="w-3.5 h-3.5" /> Download</button>
                  <button onClick={() => { setLightboxImage(null); setShowShareModal(true); }} className="px-3 py-1.5 bg-white/10 text-white rounded-sm text-xs hover:bg-white/20 transition-colors flex items-center gap-1.5" aria-label="Share image"><FiShare2 className="w-3.5 h-3.5" /> Share</button>
                </div>
              </div>
            </div>

            {/* Next */}
            {folderImages.length > 1 && (
              <button onClick={lightboxNext} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 rounded-sm flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-colors" aria-label="Next image"><FiChevronRight className="w-5 h-5" /></button>
            )}
          </div>
        )}

        {/* ── Share Modal ── */}
        <Modal open={showShareModal} onClose={() => setShowShareModal(false)} title="Share Folder" wide>
          <div className="space-y-4">
            {/* Add User */}
            <div>
              <label className="text-xs text-muted-foreground tracking-wide block mb-1.5">Add user by email</label>
              <div className="flex gap-2">
                <input type="email" placeholder="user@company.com" className="flex-1 bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" aria-label="User email for sharing" />
                <button className="px-4 py-2 bg-primary text-primary-foreground rounded-sm text-sm hover:opacity-90 transition-opacity" aria-label="Add user">Add</button>
              </div>
            </div>

            {/* Permission level */}
            <div>
              <label className="text-xs text-muted-foreground tracking-wide block mb-1.5">Permission level</label>
              <div className="flex gap-2">
                {['View', 'Download', 'Upload'].map(level => (
                  <button key={level} className="px-3 py-1.5 bg-secondary rounded-sm text-xs hover:bg-accent transition-colors">{level}</button>
                ))}
              </div>
            </div>

            {/* Expiry */}
            <div>
              <label className="text-xs text-muted-foreground tracking-wide block mb-1.5">Expiry date (optional)</label>
              <input type="date" className="bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring" aria-label="Share expiry date" />
            </div>

            {/* Current shared users */}
            <div>
              <label className="text-xs text-muted-foreground tracking-wide block mb-2">Currently shared with</label>
              {selectedFolder && selectedFolder.sharedWith.length > 0 ? (
                <div className="space-y-2">
                  {selectedFolder.sharedWith.map((initials, i) => (
                    <div key={i} className="flex items-center justify-between bg-secondary rounded-sm px-3 py-2">
                      <div className="flex items-center gap-2">
                        <AvatarChip initials={initials} color={USER_COLORS[i % USER_COLORS.length]} />
                        <span className="text-xs">User {initials}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">View</Badge>
                        <button className="text-destructive hover:opacity-80 transition-opacity" aria-label="Revoke access"><FiTrash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No one else has access yet.</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowShareModal(false)} className="px-4 py-2 bg-secondary rounded-sm text-sm hover:bg-accent transition-colors">Cancel</button>
              <button onClick={() => setShowShareModal(false)} className="px-4 py-2 bg-primary text-primary-foreground rounded-sm text-sm hover:opacity-90 transition-opacity">Confirm</button>
            </div>
          </div>
        </Modal>

        {/* ── Create Folder Modal ── */}
        <Modal open={showCreateFolderModal} onClose={() => setShowCreateFolderModal(false)} title="Create New Folder">
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground tracking-wide block mb-1.5">Folder name</label>
              <input type="text" placeholder="e.g. Q1 Reports" className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" aria-label="Folder name" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground tracking-wide block mb-1.5">Description</label>
              <textarea placeholder="Brief description of this folder's purpose..." rows={3} className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none" aria-label="Folder description" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowCreateFolderModal(false)} className="px-4 py-2 bg-secondary rounded-sm text-sm hover:bg-accent transition-colors">Cancel</button>
              <button onClick={() => setShowCreateFolderModal(false)} className="px-4 py-2 bg-primary text-primary-foreground rounded-sm text-sm hover:opacity-90 transition-opacity">Create</button>
            </div>
          </div>
        </Modal>

        {/* ── Invite User Modal ── */}
        <Modal open={showInviteModal} onClose={() => setShowInviteModal(false)} title="Invite User">
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground tracking-wide block mb-1.5">Full name</label>
              <input type="text" placeholder="John Smith" className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" aria-label="User full name" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground tracking-wide block mb-1.5">Email address</label>
              <input type="email" placeholder="john@company.com" className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" aria-label="User email" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowInviteModal(false)} className="px-4 py-2 bg-secondary rounded-sm text-sm hover:bg-accent transition-colors">Cancel</button>
              <button onClick={() => setShowInviteModal(false)} className="px-4 py-2 bg-primary text-primary-foreground rounded-sm text-sm hover:opacity-90 transition-opacity">Send Invite</button>
            </div>
          </div>
        </Modal>

        {/* ── Edit Permissions Modal ── */}
        <Modal open={!!editingUser} onClose={() => setEditingUser(null)} title={`Edit Permissions - ${editingUser?.name ?? ''}`} wide>
          {editingUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <AvatarChip initials={editingUser.initials} color={editingUser.color} size="md" />
                <div>
                  <p className="text-sm font-medium">{editingUser.name}</p>
                  <p className="text-xs text-muted-foreground">{editingUser.email}</p>
                </div>
              </div>
              <div className="space-y-3">
                {editingUser.permissions.map((perm, pi) => (
                  <div key={pi} className="flex items-center justify-between bg-secondary rounded-sm px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <FiFolder className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-xs">{perm.folderName}</span>
                    </div>
                    <div className="flex gap-1">
                      {(['View', 'Download', 'Upload'] as const).map(level => (
                        <button key={level} className={`px-2.5 py-1 rounded-sm text-[11px] transition-colors ${perm.level === level ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>{level}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEditingUser(null)} className="px-4 py-2 bg-secondary rounded-sm text-sm hover:bg-accent transition-colors">Cancel</button>
                <button onClick={() => setEditingUser(null)} className="px-4 py-2 bg-primary text-primary-foreground rounded-sm text-sm hover:opacity-90 transition-opacity">Save Changes</button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </ErrorBoundary>
  )
}
