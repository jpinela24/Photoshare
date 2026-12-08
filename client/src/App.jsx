import { useState, useEffect, useCallback, useRef, createContext, useContext, useMemo } from 'react'
import ReactDOM from 'react-dom'
import { useVirtualizer } from '@tanstack/react-virtual'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './App.css'

// ── Icons ────────────────────────────────────────────────────────────────────

const FolderIcon = ({ size = 40 }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size}>
    <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
  </svg>
)

const VideoIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="44" height="44">
    <path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z" />
  </svg>
)

const PlayBadge = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26">
    <circle cx="12" cy="12" r="12" fill="rgba(0,0,0,0.55)" />
    <polygon points="10,8 18,12 10,16" fill="white" />
  </svg>
)

const ChevronRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="13" height="13">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

const ChevronDown = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="13" height="13">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
)

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15">
    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
  </svg>
)

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" fill="white" width="22" height="22">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
)

// Minimalist stroke-icon set (replaces chunky emoji throughout the UI).
const Svg = ({ size = 15, sw = 2, fill = 'none', children }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={fill} stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
    style={{ display: 'inline-block', verticalAlign: '-0.125em', flexShrink: 0 }}>
    {children}
  </svg>
)
const TrashIcon       = (p) => <Svg {...p}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></Svg>
const FolderPlusIcon  = (p) => <Svg {...p}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><line x1="12" y1="11" x2="12" y2="15"/><line x1="10" y1="13" x2="14" y2="13"/></Svg>
const PlusIcon        = (p) => <Svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Svg>
const PencilIcon      = (p) => <Svg {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></Svg>
const StatsIcon       = (p) => <Svg {...p}><line x1="6" y1="20" x2="6" y2="12"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="14"/></Svg>
const GearIcon        = (p) => <Svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></Svg>
const UploadIcon      = (p) => <Svg {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></Svg>
const ShareIcon       = (p) => <Svg {...p}><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></Svg>
const DownloadIcon    = (p) => <Svg {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="3" x2="12" y2="15"/></Svg>
const OpenFolderIcon  = (p) => <Svg {...p}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1H3z"/><path d="M3 10h18l-2 8a2 2 0 0 1-2 1.6H7A2 2 0 0 1 5 18z"/></Svg>
const PinIcon         = (p) => <Svg {...p}><line x1="12" y1="17" x2="12" y2="22"/><path d="M9 3h6l-1 6 3 3v2H7v-2l3-3z"/></Svg>
const RefreshIcon     = (p) => <Svg {...p}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></Svg>
const LockIcon        = (p) => <Svg {...p}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></Svg>
const UnlockIcon      = (p) => <Svg {...p}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></Svg>
const CalendarIcon    = (p) => <Svg {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></Svg>
const SaveIcon        = (p) => <Svg {...p}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></Svg>
const CheckIcon       = (p) => <Svg {...p}><polyline points="20 6 9 17 4 12"/></Svg>
const CloseIcon       = (p) => <Svg {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Svg>
const WarnIcon        = (p) => <Svg {...p}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></Svg>
const CopyIcon        = (p) => <Svg {...p}><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></Svg>
const ScissorsIcon    = (p) => <Svg {...p}><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></Svg>
const RestoreIcon     = (p) => <Svg {...p}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></Svg>
const FilmIcon        = (p) => <Svg {...p}><rect x="2" y="2" width="20" height="20" rx="2"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></Svg>
const GlobeIcon       = (p) => <Svg {...p}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></Svg>
const PlugIcon        = (p) => <Svg {...p}><path d="M9 2v6M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><line x1="12" y1="17" x2="12" y2="22"/></Svg>
const LibraryIcon     = (p) => <Svg {...p}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></Svg>
const PlayIcon        = ({ size = 15 }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><polygon points="6 4 20 12 6 20"/></svg>
const ArrowUpIcon     = (p) => <Svg {...p}><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></Svg>
const ArrowDownIcon   = (p) => <Svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></Svg>
const GridSmallIcon   = (p) => <Svg {...p}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></Svg>
const GridLargeIcon   = (p) => <Svg {...p}><rect x="4" y="4" width="16" height="16" rx="1"/></Svg>
const ClockIcon       = (p) => <Svg {...p}><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></Svg>
const StarIcon        = ({ filled = false, ...p }) => <Svg {...p} fill={filled ? 'currentColor' : 'none'}><polygon points="12 2 15.1 8.6 22 9.5 17 14.3 18.2 21.2 12 17.9 5.8 21.2 7 14.3 2 9.5 8.9 8.6 12 2"/></Svg>
const CameraIcon      = (p) => <Svg {...p}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></Svg>
const ImageIcon       = (p) => <Svg {...p}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></Svg>
const HardDriveIcon   = (p) => <Svg {...p}><line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" y1="16" x2="6.01" y2="16"/><line x1="10" y1="16" x2="10.01" y2="16"/></Svg>
const GridMediumIcon  = (p) => <Svg {...p}><rect x="3" y="4" width="8" height="16"/><rect x="13" y="4" width="8" height="16"/></Svg>
const SquareIcon      = (p) => <Svg {...p}><rect x="4" y="4" width="16" height="16" rx="2"/></Svg>
const UserIcon        = (p) => <Svg {...p}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></Svg>
const RotateCcwIcon   = (p) => <Svg {...p}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></Svg>
const RotateCwIcon    = (p) => <Svg {...p}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></Svg>
const SunIcon         = (p) => <Svg {...p}><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.2" y1="4.2" x2="5.6" y2="5.6"/><line x1="18.4" y1="18.4" x2="19.8" y2="19.8"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.2" y1="19.8" x2="5.6" y2="18.4"/><line x1="18.4" y1="5.6" x2="19.8" y2="4.2"/></Svg>
const MoonIcon        = (p) => <Svg {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></Svg>
const LogoutIcon      = (p) => <Svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></Svg>
const MonitorIcon     = (p) => <Svg {...p}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></Svg>
const QrIcon          = (p) => <Svg {...p}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><line x1="14" y1="14" x2="14" y2="17"/><line x1="17" y1="14" x2="21" y2="14"/><line x1="21" y1="14" x2="21" y2="17"/><line x1="14" y1="21" x2="21" y2="21"/><line x1="17" y1="17" x2="17" y2="17"/></Svg>
const SparkleIcon     = (p) => <Svg {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></Svg>
const MapPinIcon      = (p) => <Svg {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></Svg>
const BellIcon        = (p) => <Svg {...p}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></Svg>
const SearchIcon      = (p) => <Svg {...p}><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></Svg>
const FilterIcon      = (p) => <Svg {...p}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></Svg>

// ── VideoCard ─────────────────────────────────────────────────────────────────
// Single-click  → play/pause inline in the grid card
// Double-click  → open full-screen modal

// folderCaption is the line under a folder's name on its card.
//
// The counts are the folder's immediate contents (the server does not recurse),
// so a folder of folders reports subfolders rather than a photo total. Naming
// what is actually being counted avoids implying a library-wide number.
function folderCaption(entry) {
  const parts = []
  if (entry.photos)  parts.push(`${entry.photos.toLocaleString()} photo${entry.photos === 1 ? '' : 's'}`)
  if (entry.videos)  parts.push(`${entry.videos.toLocaleString()} video${entry.videos === 1 ? '' : 's'}`)
  // Only mention subfolders when there's nothing else to say — a folder with
  // both would otherwise read as a cluttered three-part caption.
  if (!parts.length && entry.folders) parts.push(`${entry.folders.toLocaleString()} folder${entry.folders === 1 ? '' : 's'}`)
  return parts.join(' · ') || 'Empty'
}

// ── Folder action helpers ─────────────────────────────────────────────────────

// Parse drag data — always returns an array of {path, name}
function parseDragFiles(e) {
  try {
    const raw = e.dataTransfer.getData('application/photo-share')
    if (!raw) return []
    const data = JSON.parse(raw)
    // New format: { files: [...] }
    if (data.files) return data.files
    // Legacy format: { path, name }
    if (data.path) return [{ path: data.path, name: data.name }]
  } catch {}
  return []
}

// Move multiple files to a destination folder
async function batchMoveDrop(files, destFolder, token, onFileMoved) {
  const paths = files.map(f => f.path)
  const r = await adminFetch('/api/admin/batch/move', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paths, destFolder }),
  })
  if (!r.ok) return
  // Prefer the server's list of what actually moved; a 200 only means the batch
  // ran, not that every file in it left its folder.
  let moved = paths
  try {
    const data = await r.json()
    if (Array.isArray(data.moved)) moved = data.moved
  } catch {}
  moved.forEach(p => onFileMoved?.(p))
}

// Cookie-based now — the session cookie is sent automatically on same-origin
// requests, so the token arg is ignored (kept for call-site compatibility).
function adminFetch(url, _token, opts = {}) {
  return fetch(url, { credentials: 'same-origin', ...opts })
}

// ── playingPath is the path of the currently playing video (or null)
// setPlayingPath is shared across all cards so only one plays at a time
function VideoCard({ entry, onOpenModal, playingPath, setPlayingPath, focused, onFocus }) {
  const playing  = playingPath === entry.path
  const videoRef = useRef(null)
  const timerRef = useRef(null)
  const loadedRef = useRef(false) // load the video at most once per card
  const [scrub, setScrub] = useState(false)

  // Hover-scrub: reveal the video and seek it to follow the cursor's X position.
  const startScrub = () => {
    if (playing) return
    const v = videoRef.current
    if (v && !loadedRef.current) {
      v.muted = true; v.preload = 'metadata'
      try { v.load() } catch {}
      loadedRef.current = true
    }
    setScrub(true)
  }
  const scrubVideo = (e) => {
    const v = videoRef.current
    if (!v || playing) return
    const rect = e.currentTarget.getBoundingClientRect()
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    if (v.duration && isFinite(v.duration)) v.currentTime = frac * v.duration
  }
  const endScrub = () => {
    if (!scrub) return
    setScrub(false)
    const v = videoRef.current
    if (v && !playing) { try { v.pause() } catch {} }
  }

  // Play or pause whenever `playing` changes
  useEffect(() => {
    if (!videoRef.current) return
    if (playing) {
      videoRef.current.play()
    } else {
      videoRef.current.pause()
    }
  }, [playing])

  // Stop + clean up on unmount
  useEffect(() => () => {
    clearTimeout(timerRef.current)
    videoRef.current?.pause()
  }, [])

  const handleClick = () => {
    onFocus?.()
    if (timerRef.current) {
      // Second click within 220 ms → double-click → open modal
      clearTimeout(timerRef.current)
      timerRef.current = null
      setPlayingPath(null)
      onOpenModal(entry)
      return
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      // Single click: start this video (stops any other via shared state)
      setPlayingPath(prev => prev === entry.path ? null : entry.path)
    }, 220)
  }

  const { token: adminTok }                          = useContext(AdminCtx)
  const { selectMode, selected: selSet, toggleSelect } = useContext(SelectCtx)
  const { onMouseEnter: metaEnter, onMouseLeave: metaLeave, onMouseMove: metaMove, tooltip: metaTip } = useMetaTooltip(entry.path)

  return (
    <div
      className={`card card-video ${selSet.has(entry.path) ? 'card-selected' : ''} ${focused ? 'card-grid-focus' : ''}`}
      data-sel-path={entry.path}
      onClick={(e) => {
        onFocus?.()
        const additive = e.metaKey || e.ctrlKey
        if (selectMode || additive || e.shiftKey) { e.preventDefault(); toggleSelect(entry.path, { shift: e.shiftKey, additive }); return }
        handleClick(e)
      }}
      onMouseEnter={metaEnter}
      onMouseLeave={metaLeave}
      onMouseMove={metaMove}
      title={`${entry.name}\nClick to play · Double-click for fullscreen`}
      style={{position:'relative'}}
      draggable={!!adminTok}
      onDragStart={e => {
        const isSelectedVideo = selSet.has(entry.path)
        const files = isSelectedVideo && selSet.size > 1
          ? [...selSet].map(p => ({ path: p, name: p.split('/').pop() }))
          : [{ path: entry.path, name: entry.name }]
        e.dataTransfer.setData('application/photo-share', JSON.stringify({ files }))
        e.dataTransfer.effectAllowed = 'move'
        e.currentTarget.classList.add('card-dragging')
        videoRef.current?.pause(); setPlayingPath(null)
      }}
      onDragEnd={e => e.currentTarget.classList.remove('card-dragging')}
    >
      {selectMode
        ? <div className="card-checkbox">{selSet.has(entry.path) ? '✓' : ''}</div>
        : <TrashBtn entry={entry} />
      }
      <div className="card-thumb video-thumb-wrap"
        onMouseEnter={selectMode ? undefined : startScrub}
        onMouseMove={selectMode ? undefined : scrubVideo}
        onMouseLeave={endScrub}>

        <img
          className={`card-thumb photo-thumb vid-poster ${playing || scrub ? 'vid-poster-hidden' : ''}`}
          src={`/api/thumb?path=${encodeURIComponent(entry.path)}`}
          alt={entry.name}
          loading="lazy"
        />

        <video
          ref={videoRef}
          className={`inline-video ${playing || scrub ? 'inline-video-visible' : ''}`}
          src={`/api/video?path=${encodeURIComponent(entry.path)}`}
          loop
          playsInline
          preload="none"
        />

        <div className={`vid-overlay ${playing ? 'vid-overlay-playing' : ''}`}>
          {playing
            ? <div className="vid-pause-btn"><PauseIcon /></div>
            : (!scrub && <div className="play-overlay"><PlayBadge /></div>)
          }
          {playing && <div className="vid-hint">double-click for fullscreen</div>}
        </div>

      </div>
      {entry.private && <div className="card-private-badge" title="Only Me — hidden from everyone else"><LockIcon size={11} /></div>}
      <div className="card-label">{entry.name}</div>
      {metaTip}
    </div>
  )
}

// ── Admin context ─────────────────────────────────────────────────────────────

const AdminCtx    = createContext({ token: null, onDeleteRequest: () => {} })
const SelectCtx   = createContext({ selectMode: false, selected: new Set(), toggleSelect: () => {} })

// ── Delete confirmation modal ─────────────────────────────────────────────────

function DeleteConfirm({ entry, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)

  const confirm = async () => {
    setBusy(true)
    await onConfirm()
    setBusy(false)
  }

  return ReactDOM.createPortal(
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal adm-confirm" onClick={e => e.stopPropagation()}>
        <div className="adm-modal-icon adm-danger-icon"><TrashIcon size={30} /></div>
        <h2 className="adm-modal-title">Delete {entry.isDir ? 'Folder' : 'File'}?</h2>
        <p className="adm-confirm-name">{entry.name}</p>
        {entry.isDir && (
          <p className="adm-warn">⚠ All contents inside will be permanently deleted.</p>
        )}
        <p className="adm-warn">This action cannot be undone.</p>
        <div className="adm-btns">
          <button className="adm-btn" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="adm-btn adm-btn-danger" onClick={confirm} disabled={busy}>
            {busy ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ── TrashBtn ──────────────────────────────────────────────────────────────────
// Small delete button shown on cards when admin mode is active

function TrashBtn({ entry }) {
  const { token, onDeleteRequest } = useContext(AdminCtx)
  if (!token) return null

  return (
    <button
      className="trash-btn"
      title="Delete"
      onClick={e => { e.stopPropagation(); onDeleteRequest(entry) }}
    >
      <TrashIcon size={15} />
    </button>
  )
}

// ── MetaTooltip ───────────────────────────────────────────────────────────────
// Wraps a grid card. On hover, fetches file metadata and shows an overlay.

function fmtBytes(b) {
  if (!b) return ''
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`
  if (b < 1024 * 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`
  return `${(b / 1024 / 1024 / 1024).toFixed(2)} GB`
}

// Global tooltip rendered at root level via portal to avoid overflow clipping
function MetaTooltipPortal({ meta, x, y }) {
  if (!meta) return null
  return ReactDOM.createPortal(
    <div className="meta-tooltip" style={{ position:'fixed', left: x + 12, top: y + 18, zIndex: 9999, pointerEvents:'none' }}>
      {meta.width > 0 && meta.height > 0 && (
        <div className="meta-row"><span className="meta-icon"><ImageIcon size={13} /></span><span>{meta.width} × {meta.height}</span></div>
      )}
      {meta.duration && (
        <div className="meta-row"><span className="meta-icon"><ClockIcon size={13} /></span><span>{meta.duration}</span></div>
      )}
      {meta.taken && (
        <div className="meta-row"><span className="meta-icon"><CameraIcon size={13} /></span><span>{meta.taken}</span></div>
      )}
      <div className="meta-row"><span className="meta-icon"><HardDriveIcon size={13} /></span><span>{fmtBytes(meta.size)}</span></div>
      <div className="meta-row"><span className="meta-icon"><CalendarIcon size={13} /></span><span>{meta.modified}</span></div>
    </div>,
    document.body
  )
}

// useMetaTooltip — returns hover handlers + tooltip JSX to spread onto any card
function useMetaTooltip(path) {
  const [meta, setMeta]   = useState(null)
  const [pos, setPos]     = useState(null)
  const fetchedRef        = useRef(false)

  const onMouseMove  = (e) => setPos({ x: e.clientX, y: e.clientY })
  const onMouseEnter = (e) => {
    setPos({ x: e.clientX, y: e.clientY })
    if (fetchedRef.current) return
    fetchedRef.current = true
    fetch(`/api/meta?path=${encodeURIComponent(path)}`)
      .then(r => r.json()).then(setMeta).catch(() => {})
  }
  const onMouseLeave = () => setPos(null)

  const tooltip = pos && meta
    ? <MetaTooltipPortal meta={meta} x={pos.x} y={pos.y} />
    : null

  return { onMouseEnter, onMouseLeave, onMouseMove, tooltip }
}

// ── FolderThumb ───────────────────────────────────────────────────────────────
// Shows a 2×2 collage of the first photos inside a folder.
// Falls back to the plain icon if the folder has no previews yet.

function FolderThumb({ folderPath }) {
  const [info, setInfo] = useState(null)

  useEffect(() => {
    fetch(`/api/folder-info?path=${encodeURIComponent(folderPath)}`)
      .then(r => r.json())
      .then(setInfo)
      .catch(() => {})
  }, [folderPath])

  const previews = info?.previewImages ?? []

  if (previews.length === 0) {
    return (
      <div className="card-thumb folder-thumb">
        <FolderIcon size={52} />
      </div>
    )
  }

  // Pad to 4 slots by repeating what we have
  const slots = Array.from({ length: 4 }, (_, i) => previews[i % previews.length])

  return (
    <div className="card-thumb folder-collage">
      {slots.map((imgPath, i) => (
        <img
          key={i}
          className="collage-cell"
          src={`/api/thumb?path=${encodeURIComponent(imgPath)}`}
          alt=""
          loading="lazy"
        />
      ))}
      <div className="collage-overlay">
        <FolderIcon size={22} />
      </div>
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

function metaLine(info) {
  if (!info) return null
  const parts = []
  if (info.photoCount > 0) parts.push(`${info.photoCount} photo${info.photoCount !== 1 ? 's' : ''}`)
  if (info.videoCount > 0) parts.push(`${info.videoCount} video${info.videoCount !== 1 ? 's' : ''}`)
  if (info.folderCount > 0) parts.push(`${info.folderCount} folder${info.folderCount !== 1 ? 's' : ''}`)
  return parts.join(' · ') || 'Empty'
}

// ── SidebarItem (recursive) ────────────────────────────────────────────────────

function SidebarItem({ entry, currentPath, onNavigate, depth, onRefresh, onFileMoved, onPin }) {
  const { token }               = useContext(AdminCtx)
  const [info, setInfo]         = useState(null)
  const [expanded, setExpanded] = useState(false)
  const [children, setChildren] = useState(null)
  const [renaming, setRenaming] = useState(false)
  const [renamVal, setRenamVal] = useState(entry.name)
  const [creating, setCreating] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [folderError, setFolderError]             = useState(null)
  const [dragOver, setDragOver]                   = useState(false)
  const [folderPath, setFolderPath]   = useState(null)  // {fullPath, smbURL}
  const [openedToast, setOpenedToast] = useState(false)
  const renameRef   = useRef(null)
  const newFolderRef = useRef(null)

  const isCurrent  = currentPath === entry.path
  const isAncestor = currentPath.startsWith(entry.path + '/')

  useEffect(() => {
    fetch(`/api/folder-info?path=${encodeURIComponent(entry.path)}`)
      .then(r => r.json()).then(setInfo).catch(() => {})
  }, [entry.path])

  useEffect(() => {
    if (isAncestor && !expanded) setExpanded(true)
  }, [isAncestor])

  useEffect(() => {
    if (!expanded || children !== null) return
    fetch(`/api/browse?path=${encodeURIComponent(entry.path)}`)
      .then(r => r.json())
      .then(data => setChildren((data || []).filter(e => e.isDir)))
      .catch(() => setChildren([]))
  }, [expanded])

  useEffect(() => { if (renaming) renameRef.current?.select() }, [renaming])
  useEffect(() => { if (creating) newFolderRef.current?.focus() }, [creating])

  const hasSubfolders = info ? info.folderCount > 0 : (children?.length > 0)
  const isEmpty       = info ? (info.photoCount + info.videoCount + info.folderCount) === 0 : false

  // ── Rename ──
  const submitRename = async () => {
    const name = renamVal.trim()
    if (!name || name === entry.name) { setRenaming(false); return }
    setFolderError(null)
    const r = await adminFetch('/api/admin/folder/rename', token, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: entry.path, newName: name }),
    })
    if (!r.ok) { setFolderError(await r.text()); return }
    setRenaming(false)
    onRefresh()
  }

  // ── Create subfolder ──
  const submitCreate = async () => {
    const name = newFolderName.trim()
    if (!name) { setCreating(false); return }
    setFolderError(null)
    const r = await adminFetch(
      `/api/admin/folder/create?path=${encodeURIComponent(entry.path)}&name=${encodeURIComponent(name)}`,
      token, { method: 'POST' }
    )
    if (!r.ok) { setFolderError(await r.text()); return }
    setCreating(false)
    setNewFolderName('')
    setExpanded(true)
    setChildren(null) // re-fetch children
    onRefresh()
  }

  // ── Button click handlers (these buttons only render for admins — see below) ──
  const onRenameClick = () => { setRenamVal(entry.name); setRenaming(true) }
  const onCreateClick = () => { setExpanded(true); setCreating(true) }

  // ── Drop target ──
  const handleDragOver = (e) => {
    if (!token) return
    const has = e.dataTransfer.types.includes('application/photo-share')
    if (!has) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOver(true)
  }
  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(false)
  }
  const handleDrop = async (e) => {
    e.preventDefault()
    setDragOver(false)
    if (!token) return
    const files = parseDragFiles(e)
    if (!files.length) return
    await batchMoveDrop(files, entry.path, token, onFileMoved)
  }

  // ── Delete (empty only — button only renders for admins, see below) ──
  const handleDeleteClick = () => { submitDelete() }

  const submitDelete = async () => {
    setFolderError(null)
    const r = await adminFetch(
      `/api/admin/folder/delete?path=${encodeURIComponent(entry.path)}`,
      token, { method: 'DELETE' }
    )
    if (!r.ok) { setFolderError(await r.text()); return }
    onRefresh()
  }

  return (
    <div className="sbi-wrap">
      {/* Main row */}
      {renaming ? (
        <div className="sbi-row sbi-renaming" style={{ paddingLeft: `${10 + depth * 14}px` }}>
          <div className="sbi-thumb-wrap">
            <div className="sbi-thumb sbi-thumb-icon"><FolderIcon size={22} /></div>
          </div>
          <input
            ref={renameRef}
            className="sbi-rename-input"
            value={renamVal}
            onChange={e => setRenamVal(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') submitRename(); if (e.key === 'Escape') setRenaming(false) }}
            onBlur={submitRename}
          />
        </div>
      ) : (
        <div
          className={`sbi-row ${isCurrent ? 'sbi-active' : ''} ${isAncestor ? 'sbi-ancestor' : ''} ${dragOver ? 'sbi-drag-over' : ''}`}
          style={{ paddingLeft: `${10 + depth * 14}px` }}
          onClick={() => onNavigate(entry.path)}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="sbi-thumb-wrap">
            {info?.firstImage
              ? <img className="sbi-thumb" src={`/api/thumb?path=${encodeURIComponent(info.firstImage)}`} alt="" loading="lazy" />
              : <div className="sbi-thumb sbi-thumb-icon"><FolderIcon size={22} /></div>
            }
          </div>

          <div className="sbi-text">
            <div className="sbi-name">{entry.name}</div>
            <div className="sbi-meta">{metaLine(info) ?? <span className="sbi-loading">…</span>}</div>
            {info?.totalSize > 0 && <div className="sbi-size">{fmtSize(info.totalSize)}</div>}
            {/* Action buttons — subtle row under the name */}
            <div className="sbi-actions" onClick={e => e.stopPropagation()}>
              <button className="sbi-act-btn" title="Pin to sidebar" onClick={() => onPin?.(entry.path)}><PinIcon size={14} /></button>
              <button className="sbi-act-btn" title="Open folder in Finder / Explorer"
                onClick={() => fetch(`/api/open-folder?path=${encodeURIComponent(entry.path)}`)
                  .then(r => r.json())
                  .then(d => setFolderPath(d))
                  .catch(() => {})
                }><OpenFolderIcon size={14} /></button>
              {token && <>
                <button className="sbi-act-btn" title="Rename folder" onClick={onRenameClick}><PencilIcon size={14} /></button>
                <button className="sbi-act-btn" title="New subfolder" onClick={onCreateClick}><PlusIcon size={14} /></button>
                <button
                  className={`sbi-act-btn sbi-act-del ${!isEmpty ? 'sbi-act-disabled' : ''}`}
                  title={isEmpty ? 'Delete folder' : 'Cannot delete — folder is not empty'}
                  onClick={isEmpty ? handleDeleteClick : undefined}
                ><TrashIcon size={14} /></button>
              </>}
            </div>
          </div>

          {hasSubfolders && (
            <button className="sbi-toggle" onClick={e => { e.stopPropagation(); setExpanded(v => !v) }}>
              {expanded ? <ChevronDown /> : <ChevronRight />}
            </button>
          )}
        </div>
      )}

      {/* Inline error */}
      {folderError && (
        <div className="sbi-folder-error" onClick={() => setFolderError(null)}>{folderError} ✕</div>
      )}

      {/* Opened toast */}
      {openedToast && <div className="sbi-opened-toast"><OpenFolderIcon size={13} /> Opened in Explorer</div>}

      {/* Folder path popup */}
      {folderPath && (() => {
        const isMac = /mac/i.test(navigator.platform) || /mac os/i.test(navigator.userAgent)
        const addr  = isMac ? folderPath.smbURL : folderPath.fullPath
        const label = isMac ? 'Mac address (smb://)' : 'Server path'

        return ReactDOM.createPortal(
          <div className="adm-overlay" onClick={() => setFolderPath(null)}>
            <div className="adm-modal" onClick={e => e.stopPropagation()}>
              <div className="adm-modal-icon"><OpenFolderIcon size={30} /></div>
              <h2 className="adm-modal-title">Open Folder</h2>

              {/* Share not configured */}
              {!folderPath.smbURL && (
                <p className="adm-warn" style={{marginBottom:10}}>
                  SMB share not configured. Set an <code style={{background:'#1a1a26',padding:'1px 4px',borderRadius:3}}>SMB Share Name</code> in Settings to enable network paths.
                </p>
              )}

              {/* Address for this OS */}
              {addr && (
                <>
                  <p className="adm-modal-sub" style={{marginBottom:6, textAlign:'left'}}>{label}:</p>
                  <div className="path-box">
                    <span className="path-text">{addr}</span>
                    <button className="path-copy-btn" onClick={() =>
                      navigator.clipboard.writeText(addr).catch(()=>{})
                    }>Copy</button>
                  </div>
                </>
              )}

              {/* Mac instructions */}
              {isMac && folderPath.smbURL && (
                <div style={{marginTop:12}}>
                  <a
                    href={folderPath.smbURL}
                    className="adm-btn adm-btn-primary"
                    style={{display:'block', textAlign:'center', marginBottom:10, textDecoration:'none'}}
                    onClick={() => setFolderPath(null)}
                  >
                    Open in Finder
                  </a>
                  <p className="adm-modal-sub" style={{textAlign:'center'}}>
                    Firefox/Chrome: press <kbd style={{background:'#1a1a26',padding:'1px 6px',borderRadius:4,border:'1px solid #2d2d36'}}>⌘K</kbd> in Finder and paste the address above.
                  </p>
                </div>
              )}

              <div className="adm-btns" style={{marginTop:14}}>
                <button className="adm-btn" onClick={() => setFolderPath(null)}>Close</button>
              </div>
            </div>
          </div>,
          document.body
        )
      })()}

      {/* Children + new folder input */}
      {expanded && (
        <div className="sbi-children">
          {creating && (
            <div className="sbi-new-folder-row" style={{ paddingLeft: `${10 + (depth + 1) * 14}px` }}>
              <div className="sbi-thumb sbi-thumb-icon" style={{width:44,height:44,flexShrink:0}}><FolderIcon size={22} /></div>
              <input
                ref={newFolderRef}
                className="sbi-rename-input"
                placeholder="Folder name…"
                value={newFolderName}
                onChange={e => setNewFolderName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') submitCreate(); if (e.key === 'Escape') { setCreating(false); setNewFolderName('') } }}
                onBlur={submitCreate}
              />
            </div>
          )}
          {children?.map(child => (
            <SidebarItem
              key={child.path}
              entry={child}
              currentPath={currentPath}
              onNavigate={onNavigate}
              depth={depth + 1}
              onRefresh={onRefresh}
              onFileMoved={onFileMoved}
              onPin={onPin}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Sidebar ───────────────────────────────────────────────────────────────────

const TRASH_PATH = '__trash__'

// ── PinnedItem ────────────────────────────────────────────────────────────────

function PinnedItem({ pinnedPath, currentPath, onNavigate, onUnpin, onFileMoved }) {
  const { token }         = useContext(AdminCtx)
  const [info, setInfo]   = useState(null)
  const [dragOver, setDragOver] = useState(false)

  useEffect(() => {
    fetch(`/api/folder-info?path=${encodeURIComponent(pinnedPath)}`)
      .then(r => r.json()).then(setInfo).catch(() => {})
  }, [pinnedPath])

  const name = pinnedPath.split('/').pop() || 'All Photos'
  const isActive = currentPath === pinnedPath

  const handleDragOver = (e) => {
    if (!token) return
    if (!e.dataTransfer.types.includes('application/photo-share')) return
    e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOver(true)
  }
  const handleDrop = async (e) => {
    e.preventDefault(); setDragOver(false)
    if (!token) return
    const files = parseDragFiles(e)
    if (!files.length) return
    await batchMoveDrop(files, pinnedPath, token, onFileMoved)
  }

  return (
    <div
      className={`pinned-item ${isActive ? 'pinned-active' : ''} ${dragOver ? 'sbi-drag-over' : ''}`}
      onClick={() => onNavigate(pinnedPath)}
      onDragOver={handleDragOver}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(false) }}
      onDrop={handleDrop}
    >
      <div className="pinned-thumb-wrap">
        {info?.firstImage
          ? <img className="pinned-thumb" src={`/api/thumb?path=${encodeURIComponent(info.firstImage)}`} alt="" loading="lazy" />
          : <div className="pinned-thumb pinned-thumb-icon"><FolderIcon size={18} /></div>
        }
      </div>
      <div className="pinned-name" title={pinnedPath}>{name}</div>
      <button className="pinned-unpin" title="Unpin" onClick={e => { e.stopPropagation(); onUnpin(pinnedPath) }}><CloseIcon size={13} /></button>
    </div>
  )
}

// ── UploadInboxItem ───────────────────────────────────────────────────────────

function UploadInboxItem({ folderName, currentPath, onNavigate, onFileMoved, onUpload }) {
  const { token }               = useContext(AdminCtx)
  const [info, setInfo]         = useState(null)
  const [dragOver, setDragOver] = useState(false)

  useEffect(() => {
    fetch(`/api/folder-info?path=${encodeURIComponent(folderName)}`)
      .then(r => r.json()).then(setInfo).catch(() => {})
  }, [folderName])

  // Two very different drags land here: files dragged in from the desktop
  // (upload them — no login needed, same as the grid drop zone), and library
  // files dragged within the app (move them into the inbox — admin only).
  const isFileDrag = (e) => e.dataTransfer.types.includes('Files')
  const isMoveDrag = (e) => e.dataTransfer.types.includes('application/photo-share')

  const handleDragOver = (e) => {
    if (isFileDrag(e) && onUpload) {
      e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setDragOver(true)
      return
    }
    if (!isMoveDrag(e)) return
    e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOver(true)
  }

  const handleDrop = async (e) => {
    e.preventDefault(); e.stopPropagation(); setDragOver(false)
    if (isFileDrag(e) && onUpload) {
      if (e.dataTransfer.files.length) onUpload(e.dataTransfer.files)
      return
    }
    if (!token) return
    const files = parseDragFiles(e)
    if (!files.length) return
    await batchMoveDrop(files, folderName, token, onFileMoved)
  }

  return (
    <button
      className={`inbox-item ${currentPath === folderName ? 'inbox-active' : ''} ${dragOver ? 'sbi-drag-over' : ''}`}
      onClick={() => onNavigate(folderName)}
      onDragOver={handleDragOver}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(false) }}
      onDrop={handleDrop}
    >
      <div className="sbi-thumb-wrap">
        {info?.firstImage
          ? <img className="sbi-thumb" src={`/api/thumb?path=${encodeURIComponent(info.firstImage)}`} alt="" loading="lazy" />
          : <div className="sbi-thumb sbi-thumb-icon" style={{color:'#f59e0b'}}><UploadIcon size={20} /></div>
        }
      </div>
      <div className="sbi-text">
        <div className="sbi-name" style={{color:'#fbbf24'}}>Upload Inbox</div>
        <div className="sbi-meta">{metaLine(info) ?? '…'}</div>
      </div>
      {onUpload && (
        <label className="inbox-upload-btn" title="Upload files to inbox"
          onClick={e => e.stopPropagation()}>
          <UploadIcon size={15} />
          <input type="file" multiple accept="image/*,video/*,.heic,.heif,.HEIC,.HEIF,.mov,.MOV,.mkv,.MKV,.avi,.wmv,.m4v,.flv,.ts,.webm,image/heic,image/heif,video/quicktime" style={{display:'none'}} onChange={e => { if (e.target.files.length) onUpload(e.target.files); e.target.value='' }} />
        </label>
      )}
    </button>
  )
}

// `reloadKey` lets the app tell the sidebar that files moved between folders, so
// the per-folder photo counts re-fetch instead of sitting stale until a refresh.
function Sidebar({ currentPath, onNavigate, onFileMoved, onShowStats, onShowSettings, uploadFolderName, onUpload, reloadKey = 0 }) {
  const { token } = useContext(AdminCtx)
  const [roots, setRoots]       = useState([])
  const [rootInfo, setRootInfo] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [creatingRoot, setCreatingRoot] = useState(false)
  const [rootFolderName, setRootFolderName] = useState('')
  const [rootError, setRootError] = useState(null)
  const rootInputRef  = useRef(null)

  const [pinned, setPinned] = useState(() => {
    try { return JSON.parse(localStorage.getItem('photoshare-pinned') || '[]') }
    catch { return [] }
  })

  const pin = (path) => setPinned(prev => {
    if (prev.includes(path)) return prev
    const next = [...prev, path]
    localStorage.setItem('photoshare-pinned', JSON.stringify(next))
    return next
  })

  const unpin = (path) => setPinned(prev => {
    const next = prev.filter(p => p !== path)
    localStorage.setItem('photoshare-pinned', JSON.stringify(next))
    return next
  })
  const [rootDragOver, setRootDragOver] = useState(false)

  const handleRootDragOver = (e) => {
    if (!token) return
    if (!e.dataTransfer.types.includes('application/photo-share')) return
    e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setRootDragOver(true)
  }
  const handleRootDrop = async (e) => {
    e.preventDefault(); setRootDragOver(false)
    if (!token) return
    const files = parseDragFiles(e)
    if (!files.length) return
    await batchMoveDrop(files, '', token, onFileMoved)
  }

  const refresh = () => setRefreshKey(k => k + 1)
  // Either source of change remounts the tree; SidebarItem fetches its own
  // counts on mount, so a new key is what makes them refresh.
  const treeKey = `${refreshKey}:${reloadKey}`

  useEffect(() => {
    fetch('/api/browse?path=')
      .then(r => r.json())
      .then(data => setRoots((data || []).filter(e => e.isDir)))
      .catch(() => {})
    fetch('/api/folder-info?path=')
      .then(r => r.json())
      .then(setRootInfo)
      .catch(() => {})
  }, [treeKey])

  useEffect(() => { if (creatingRoot) rootInputRef.current?.focus() }, [creatingRoot])

  const submitRootCreate = async () => {
    const name = rootFolderName.trim()
    if (!name) { setCreatingRoot(false); return }
    setRootError(null)
    const r = await adminFetch(
      `/api/admin/folder/create?path=&name=${encodeURIComponent(name)}`,
      token, { method: 'POST' }
    )
    if (!r.ok) { setRootError(await r.text()); return }
    setCreatingRoot(false)
    setRootFolderName('')
    refresh()
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">Library</div>

      {/* Pinned folders */}
      {pinned.length > 0 && (
        <>
          <div className="sidebar-header" style={{paddingTop:6}}><PinIcon size={12} /> Pinned</div>
          <div className="pinned-list">
            {pinned.map(p => (
              <PinnedItem
                key={p}
                pinnedPath={p}
                currentPath={currentPath}
                onNavigate={onNavigate}
                onUnpin={unpin}
                onFileMoved={onFileMoved}
              />
            ))}
          </div>
          <div className="sidebar-divider" />
        </>
      )}

        {/* Views — ways of looking at the whole library, so they sit with it
            rather than down among the maintenance tools. */}
        <div className="sidebar-views">
          <button className={`util-btn ${currentPath === TIMELINE_PATH ? 'util-active' : ''}`} onClick={() => onNavigate(TIMELINE_PATH)}><CalendarIcon size={14} /> Timeline</button>
          <button className={`util-btn ${currentPath === FAVORITES_PATH ? 'util-active' : ''}`} onClick={() => onNavigate(FAVORITES_PATH)}><StarIcon size={14} /> Favorites</button>
          <button className={`util-btn ${currentPath === PEOPLE_PATH ? 'util-active' : ''}`} onClick={() => onNavigate(PEOPLE_PATH)}><UserIcon size={14} /> People</button>
          {token && <button className={`util-btn ${currentPath === PRIVATE_PATH ? 'util-active' : ''}`} onClick={() => onNavigate(PRIVATE_PATH)}><LockIcon size={14} /> Private</button>}
          <button className={`util-btn ${currentPath === MEMORIES_PATH ? 'util-active' : ''}`} onClick={() => onNavigate(MEMORIES_PATH)}><SparkleIcon size={14} /> On This Day</button>
          <button className={`util-btn ${currentPath === MAP_PATH ? 'util-active' : ''}`} onClick={() => onNavigate(MAP_PATH)}><MapPinIcon size={14} /> Map</button>
        </div>
        <div className="sidebar-divider" />

        {/* Root / All Photos */}
        <button
          className={`sbi-all ${currentPath === '' ? 'sbi-active' : ''} ${rootDragOver ? 'sbi-drag-over' : ''}`}
          onClick={() => onNavigate('')}
          onDragOver={handleRootDragOver}
          onDragLeave={() => setRootDragOver(false)}
          onDrop={handleRootDrop}
        >
          <div className="sbi-thumb-wrap">
            <div className="sbi-thumb sbi-thumb-icon"><HomeIcon /></div>
          </div>
          <div className="sbi-text">
            <div className="sbi-name">All Photos</div>
            <div className="sbi-meta">{metaLine(rootInfo) ?? '…'}</div>
          </div>
        </button>

        {/* Upload Inbox — permanent pinned entry, no edit tools */}
        <UploadInboxItem
          folderName={uploadFolderName}
          currentPath={currentPath}
          onNavigate={onNavigate}
          onFileMoved={onFileMoved}
          onUpload={onUpload}
        />

        <div className="sidebar-divider" />

        {/* New root folder — admin only */}
        {token && (
        <div className="sbi-root-actions">
          {creatingRoot ? (
            <div className="sbi-new-folder-row sbi-new-folder-root">
              <div className="sbi-thumb sbi-thumb-icon" style={{width:44,height:44,flexShrink:0}}><FolderIcon size={22}/></div>
              <input
                ref={rootInputRef}
                className="sbi-rename-input"
                placeholder="Folder name…"
                value={rootFolderName}
                onChange={e => setRootFolderName(e.target.value)}
                onKeyDown={e => { if (e.key==='Enter') submitRootCreate(); if (e.key==='Escape') { setCreatingRoot(false); setRootFolderName('') }}}
                onBlur={submitRootCreate}
              />
            </div>
          ) : (
            <button className="sbi-new-root-btn" onClick={() => setCreatingRoot(true)}><PlusIcon size={14} /> New Folder</button>
          )}
          {rootError && <div className="sbi-folder-error" onClick={() => setRootError(null)}>{rootError} ✕</div>}
        </div>
        )}

        <nav className="sidebar-nav">
          {roots.map(r => (
            <SidebarItem
              key={r.path + treeKey}
              entry={r}
              currentPath={currentPath}
              onNavigate={onNavigate}
              depth={0}
              onRefresh={refresh}
              onFileMoved={onFileMoved}
              onPin={pin}
            />
          ))}
        </nav>

      {/* Bottom buttons */}
      <div className="sidebar-divider" style={{marginTop:'auto'}} />
      <div className="sidebar-utils">
        <button className={`util-btn ${currentPath === DUPES_PATH ? 'util-active' : ''}`} onClick={() => onNavigate(DUPES_PATH)}><CopyIcon size={14} /> Duplicates</button>
        {token && (
          <button className="util-btn" title="Clear and rebuild every cached thumbnail" onClick={async () => {
            await adminFetch('/api/thumbs/clear', token, { method: 'POST' })
          }}><RefreshIcon size={14} /> Rebuild Thumbnails</button>
        )}
        {token && <button className="util-btn" onClick={() => onShowSettings()}><GearIcon size={14} /> Settings</button>}
        <button className="util-btn" onClick={() => onShowStats()}><StatsIcon size={14} /> Storage Stats</button>
        <button className={`util-btn ${currentPath === TRASH_PATH ? 'util-active' : ''}`} onClick={() => onNavigate(TRASH_PATH)}><TrashIcon size={14} /> Recycle Bin</button>
      </div>
    </aside>
  )
}

const DUPES_PATH = '__duplicates__'
const MEMORIES_PATH = '__memories__'
const MAP_PATH = '__map__'
const TIMELINE_PATH = '__timeline__'
const FAVORITES_PATH = '__favorites__'
const PRIVATE_PATH   = '__private__'
const PEOPLE_PATH = '__people__'

// The special views render their own content instead of a folder listing, so
// the grid, toolbar, drag-drop and browse fetch all sit them out. One predicate
// rather than a chain repeated at each site — that chain had to be edited in
// five places every time a view was added, which is how a view ends up half
// wired in.
const SPECIAL_PATHS = [TRASH_PATH, DUPES_PATH, MEMORIES_PATH, MAP_PATH, TIMELINE_PATH, FAVORITES_PATH, PEOPLE_PATH, PRIVATE_PATH]
const isSpecialPath = (p) => SPECIAL_PATHS.includes(p)

// ── MapView (geotagged photos on a map) ────────────────────────────────────────
function MapView({ onOpen, onItems }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const [status, setStatus] = useState('loading') // loading | building | empty | ok | error

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current).setView([20, 0], 2)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map)
    mapRef.current = map
    setTimeout(() => map.invalidateSize(), 120)

    fetch('/api/geo').then(r => r.json()).then(d => {
      if (!d.built) { setStatus('building'); return }
      const pts = d.points || []
      if (!pts.length) { setStatus('empty'); return }
      setStatus('ok')
      // Give the viewer the pins as a list so ‹ › walk the geotagged photos
      // instead of opening on a dead end.
      onItems?.(pts.map(p => ({ name: p.name, path: p.path, isVideo: p.isVideo })))
      setTimeout(() => map.invalidateSize(), 60)
      const markers = pts.map(p => {
        const icon = L.divIcon({ className: 'map-pin', iconSize: [14, 14] })
        const m = L.marker([p.lat, p.lng], { icon, title: p.name })
        m.on('click', () => onOpen({ name: p.name, path: p.path, isVideo: p.isVideo }))
        return m
      })
      const group = L.featureGroup(markers).addTo(map)
      try { map.fitBounds(group.getBounds().pad(0.2)) } catch {}
    }).catch(() => setStatus('error'))

    return () => { map.remove(); mapRef.current = null }
  }, [])

  return (
    <div className="map-view">
      {status === 'building' && <div className="map-banner">Building location index… reopen in a moment.</div>}
      {status === 'empty' && <div className="map-banner">No geotagged photos found in your library.</div>}
      {status === 'error' && <div className="map-banner">Couldn't load the map.</div>}
      <div ref={containerRef} className="map-canvas" />
    </div>
  )
}

// ── MemoriesView ("On This Day") ───────────────────────────────────────────────
function MemoriesView({ onOpen, onItems }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    let alive = true
    const load = () => fetch('/api/on-this-day').then(r => r.json()).then(d => { if (alive) setData(d) }).catch(() => {})
    load()
    // If the index isn't built yet, poll until it is.
    const iv = setInterval(() => { if (!data?.built) load(); else clearInterval(iv) }, 3000)
    return () => { alive = false; clearInterval(iv) }
  }, [data?.built])

  // Flatten the year groups in display order and hand them to the viewer, so
  // opening a memory isn't a dead end — same fix the Timeline got.
  useEffect(() => {
    if (!data?.groups) return
    onItems?.(data.groups.flatMap(g => g.items.map(it => ({ ...it, name: it.name }))))
  }, [data, onItems])
  useEffect(() => () => onItems?.(null), [onItems])

  const today = new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric' })

  if (!data) return <div className="status"><div className="spinner" /><span>Loading…</span></div>
  if (!data.built) return <div className="status"><div className="spinner" /><span>Building memories index…</span></div>
  if (!data.groups?.length) return <div className="status muted">No photos taken on {today} in past years — check back another day.</div>

  return (
    <div className="memories-view">
      <div className="memories-head">
        <h2 className="trash-title"><SparkleIcon size={18} /> On This Day</h2>
        <span className="memories-sub">{today}</span>
      </div>
      {data.groups.map(g => (
        <div key={g.year} className="memories-group">
          <div className="memories-year">
            {g.year} <span className="memories-ago">· {g.yearsAgo} year{g.yearsAgo !== 1 ? 's' : ''} ago</span>
          </div>
          <div className="memories-grid">
            {g.items.map(it => (
              <button key={it.path} className="memories-cell" title={it.name}
                onClick={() => onOpen({ name: it.name, path: it.path, isVideo: it.isVideo })}>
                <img src={`/api/thumb?path=${encodeURIComponent(it.path)}`} alt={it.name} loading="lazy" />
                {it.isVideo && <span className="memories-play"><PlayIcon size={14} /></span>}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── TimelineView ──────────────────────────────────────────────────────────────
//
// The library newest-first by capture date, independent of folders. Folders
// answer "where did I put it"; this answers "roughly when", which is how you
// look for a photo once there are more than a few thousand.
//
// Pages in as you scroll rather than loading everything: a large library is
// megabytes of JSON, which is slow to parse and painful on a phone. The month
// rail jumps straight to an offset the server already computed, so reaching
// 2019 costs one request rather than scrolling through every year since.

const PAGE = 200

function TimelineView({ onOpen, onItems }) {
  const [items, setItems]     = useState([])
  const [buckets, setBuckets] = useState([])
  const [total, setTotal]     = useState(0)
  const [built, setBuilt]     = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const nextRef   = useRef(0)     // offset of the next page
  const loadingRef = useRef(false) // guards against overlapping scroll fetches
  const sentinel  = useRef(null)

  // from === null continues the current run; a number restarts at that offset
  // (a jump from the month rail).
  const load = useCallback(async (from = null) => {
    if (loadingRef.current) return
    const restart = from !== null
    const offset = restart ? from : nextRef.current
    if (!restart && offset > 0 && offset >= total && total > 0) return
    loadingRef.current = true
    setLoading(true)
    try {
      const r = await fetch(`/api/timeline?offset=${offset}&limit=${PAGE}`)
      if (!r.ok) throw new Error(`Server error ${r.status}`)
      const d = await r.json()
      setBuilt(d.built)
      setTotal(d.total)
      if (d.buckets) setBuckets(d.buckets)
      nextRef.current = offset + d.items.length
      setItems(prev => {
        if (restart) return d.items
        // The index rebuilds daily; if that happens mid-scroll the same path
        // can arrive twice. Drop repeats rather than rendering a duplicate
        // card with a duplicate React key.
        const seen = new Set(prev.map(i => i.path))
        return [...prev, ...d.items.filter(i => !seen.has(i.path))]
      })
      setError(null)
    } catch (e) {
      setError(e.message)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [total])

  useEffect(() => { load(0) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Hand the loaded items to the viewer so ‹ › and the strip work here the way
  // they do in a folder. It re-publishes as more pages arrive, so navigation
  // reaches everything scrolled in so far.
  useEffect(() => { onItems?.(items) }, [items, onItems])
  useEffect(() => () => onItems?.(null), [onItems]) // release on unmount

  // Poll until the date index exists — on a cold start it is built a few
  // seconds after boot, same as On This Day.
  useEffect(() => {
    if (built) return
    const iv = setInterval(() => load(0), 3000)
    return () => clearInterval(iv)
  }, [built, load])

  // Load the next page when the sentinel scrolls into view. rootMargin starts
  // the fetch before it is visible so scrolling stays smooth.
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) load()
    }, { rootMargin: '600px' })
    io.observe(el)
    return () => io.disconnect()
  }, [load])

  const jumpTo = (b) => {
    // .main is the scroll container; the window itself doesn't scroll.
    document.querySelector('.main')?.scrollTo({ top: 0 })
    load(b.offset)
  }

  if (!built) return <div className="status"><div className="spinner" /><span>Building the date index…</span></div>
  if (error && !items.length) return <div className="status muted">Couldn't load the timeline: {error}</div>
  if (!loading && !items.length) return <div className="status muted">No photos or videos yet.</div>

  // Insert a header whenever the month changes. The list is already sorted by
  // the server, so this is a single pass with no grouping pass of its own.
  let lastMonth = null
  const rows = []
  for (const it of items) {
    const d = new Date(it.taken * 1000)
    const key = `${d.getFullYear()}-${d.getMonth()}`
    if (key !== lastMonth) {
      lastMonth = key
      rows.push({ header: d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), key })
    }
    rows.push({ item: it })
  }

  const more = nextRef.current < total

  return (
    <div className="timeline-view">
      <div className="timeline-head">
        <h2 className="trash-title"><CalendarIcon size={18} /> Timeline</h2>
        <span className="memories-sub">{total.toLocaleString()} item{total !== 1 ? 's' : ''}, newest first</span>
      </div>

      <div className="timeline-body">
        <div className="timeline-scroll">
          {rows.map(r => r.header ? (
            <div key={`h-${r.key}`} className="timeline-month">{r.header}</div>
          ) : (
            <button key={r.item.path} className="memories-cell" title={r.item.name}
              onClick={() => onOpen({ name: r.item.name, path: r.item.path, isVideo: r.item.isVideo })}>
              <img src={`/api/thumb?path=${encodeURIComponent(r.item.path)}`} alt={r.item.name} loading="lazy" />
              {r.item.isVideo && <span className="memories-play"><PlayIcon size={14} /></span>}
            </button>
          ))}
          <div ref={sentinel} className="timeline-sentinel">
            {loading && <div className="spinner" />}
            {!loading && !more && items.length > 0 && <span className="muted">That's everything.</span>}
          </div>
        </div>

        {buckets.length > 1 && (
          <nav className="timeline-rail" aria-label="Jump to month">
            {buckets.map(b => (
              <button key={b.key} className="timeline-rail-btn" onClick={() => jumpTo(b)} title={`${b.count} item${b.count !== 1 ? 's' : ''}`}>
                <span className="timeline-rail-label">{b.label}</span>
                <span className="timeline-rail-count">{b.count}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  )
}

// ── PeopleView ────────────────────────────────────────────────────────────────
//
// Face groups, and the tools to correct them. The design assumption throughout
// is that the grouping is a first draft: ArcFace similarity falls a long way
// across a big age gap, so one person legitimately produces several groups.
// Merging is therefore the primary action, not an edge case.

function PeopleView({ onOpen, onItems }) {
  const { token } = useContext(AdminCtx)
  const [people, setPeople]   = useState(null)
  const [status, setStatus]   = useState(null)
  const [openId, setOpenId]   = useState(null)   // group being inspected
  const [mode, setMode]       = useState('faces') // 'faces' = crops, 'photos' = whole frames
  const [groupFaces, setGroupFaces] = useState([])
  const [picked, setPicked]   = useState(() => new Set()) // groups picked to merge
  const [selFaces, setSelFaces] = useState(() => new Set())
  const [naming, setNaming]   = useState(null)
  const [mergePrompt, setMergePrompt] = useState(null)
  // Bumped to refetch the open group's faces after an edit. Closing and
  // reopening the group would do it too, but now that the group is a dialog
  // that reads as a flicker of the whole panel.
  const [groupVersion, setGroupVersion] = useState(0)
  // Photo-level selection, separate from selFaces. A face and the photo it
  // came from are different things to act on: detaching a face changes the
  // grouping, deleting a photo removes the file. Sharing one selection between
  // the two modes would make "Remove from this person" and "Delete" look like
  // neighbours when one is reversible in a click and the other is a file
  // operation.
  const [selPhotos, setSelPhotos] = useState(() => new Set())
  const [movePicker, setMovePicker] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [busySuggestion, setBusySuggestion] = useState(null)
  // Name typed on a suggestion card, keyed by pair. Optional: merging without
  // one is still allowed, it just leaves the result unnamed as before.
  const [suggestNames, setSuggestNames] = useState({})
  const [nameText, setNameText] = useState('')

  const loadPeople = () =>
    fetch('/api/people', { credentials: 'same-origin' })
      .then(r => r.json()).then(d => setPeople(d.people || [])).catch(() => setPeople([]))

  const loadStatus = () =>
    fetch('/api/faces/status', { credentials: 'same-origin' })
      .then(r => r.json()).then(setStatus).catch(() => {})

  // Groups that look like the same person. The server declines to compute
  // these while a scan is running, since the grouping is still moving.
  const loadSuggestions = () =>
    fetch('/api/people/suggestions', { credentials: 'same-origin' })
      .then(r => r.json()).then(d => setSuggestions(d.suggestions || [])).catch(() => setSuggestions([]))

  useEffect(() => { loadPeople(); loadStatus(); loadSuggestions() }, [])
  // Poll only while a scan is running, so the view is quiet at rest.
  useEffect(() => {
    if (!status?.running) return
    const iv = setInterval(() => { loadStatus(); loadPeople() }, 4000)
    // A finished scan regroups everything, so the old suggestions are stale.
    return () => { clearInterval(iv); loadSuggestions() }
  }, [status?.running])

  useEffect(() => {
    if (!openId) { setGroupFaces([]); setSelFaces(new Set()); setSelPhotos(new Set()); return }
    fetch(`/api/people/faces?id=${encodeURIComponent(openId)}`, { credentials: 'same-origin' })
      .then(r => r.json()).then(d => setGroupFaces(d.faces || [])).catch(() => setGroupFaces([]))
  }, [openId, groupVersion])

  // The faces of a group are not the same list as its photos: one frame can
  // hold two faces the clusterer put in the same group, and then the photo
  // would appear twice. Collapse by path, and remember how many faces each
  // frame contributed — a frame with two faces of "the same" person is itself
  // a grouping mistake worth seeing while auditing.
  const groupPhotos = useMemo(() => {
    const by = new Map()
    for (const f of groupFaces) {
      const at = by.get(f.path)
      if (at) { at.faces++; continue }
      by.set(f.path, { path: f.path, name: f.name, isVideo: false, taken: f.taken, faces: 1 })
    }
    return [...by.values()]
  }, [groupFaces])

  // Esc closes the group — unless the photo viewer is open on top of it, which
  // owns Esc for itself. Without that check, opening a photo from a group and
  // pressing Esc would close both and dump you back at the grid of groups.
  useEffect(() => {
    if (!openId) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (document.querySelector('.modal')) return
      setOpenId(null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [openId])

  // Hand the group's photos to the viewer so it pages through them the way it
  // pages a folder. Without this, opening a photo from a group dead-ends with
  // no prev/next, which makes auditing a 200-photo group unusable.
  useEffect(() => { onItems?.(openId ? groupPhotos : null) }, [openId, groupPhotos, onItems])
  useEffect(() => () => onItems?.(null), [onItems]) // release on unmount

  const post = async (url, body) => {
    const r = await adminFetch(url, token, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
    await loadPeople()
    return r.ok
  }

  // Naming a group the same as an existing person is how you say "these are
  // the same person" — but the server won't act on that silently, because
  // families reuse names. It reports the clash and we ask.
  const saveName = async (id) => {
    const name = nameText
    setNaming(null); setNameText('')
    const r = await adminFetch('/api/people/name', token, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name }),
    })
    if (r.status === 409) {
      const { conflict } = await r.json()
      setMergePrompt({ id, name, other: conflict })
      return
    }
    await loadPeople()
    if (openId === id) setOpenId(null) // naming moves the group to a new id
  }

  const confirmNameMerge = async () => {
    const { id, name } = mergePrompt
    setMergePrompt(null)
    await post('/api/people/name', { id, name, merge: true })
    if (openId === id) setOpenId(null)
  }

  const mergePicked = async () => {
    const ids = [...picked]
    if (ids.length < 2) return
    // Named groups first, so the merged person keeps a name the user chose.
    ids.sort((a, b) => (people.find(p => p.id === b)?.named ? 1 : 0) - (people.find(p => p.id === a)?.named ? 1 : 0))
    await post('/api/people/merge', { ids })
    setPicked(new Set()); setOpenId(null)
  }

  // The positive correction: "this face IS that person". Without it a
  // misplaced face can only be pushed out, and the next pass is free to put it
  // back where it was.
  const assignTo = async (value) => {
    const ids = [...selFaces]
    if (!ids.length) return
    let body
    if (value === '__new__') {
      const name = window.prompt('Name for the new person')
      if (!name || !name.trim()) return
      body = { faceIds: ids, name: name.trim() }
    } else {
      body = { faceIds: ids, personId: value }
    }
    await post('/api/people/assign', body)
    setSelFaces(new Set())
    setGroupVersion(v => v + 1)
  }

  // Merge, and name the result in the same step. Merging promotes the survivor
  // to a new id, so the name has to be applied to what the server reports back,
  // not to either of the ids we sent.
  const acceptSuggestion = async (sg) => {
    const key = `${sg.a}|${sg.b}`
    const name = (suggestNames[key] ?? defaultSuggestName(sg)).trim()
    setBusySuggestion(key)
    const r = await adminFetch('/api/people/merge', token, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: [sg.a, sg.b] }),
    })
    let mergedId = null
    try { mergedId = (await r.json()).id } catch {}

    // Only name when the user actually asked for one, and skip it when the
    // merge already carried that name across from one of the two sides.
    if (mergedId && name && name !== sg.aName && name !== sg.bName) {
      const nr = await adminFetch('/api/people/name', token, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: mergedId, name }),
      })
      // Someone of that name already exists: the server won't guess, and the
      // existing prompt already handles the question properly.
      if (nr.status === 409) {
        const { conflict } = await nr.json()
        setMergePrompt({ id: mergedId, name, other: conflict })
      }
    }
    setSuggestNames(prev => { const n = { ...prev }; delete n[key]; return n })
    await loadPeople()
    await loadSuggestions()
    setBusySuggestion(null)
  }

  // If one side is already named, that name is almost certainly the answer.
  const defaultSuggestName = (sg) => sg.aName || sg.bName || ''

  const rejectSuggestion = async (sg) => {
    setBusySuggestion(`${sg.a}|${sg.b}`)
    await adminFetch('/api/people/suggestions/dismiss', token, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ a: sg.a, b: sg.b }),
    })
    await loadSuggestions()
    setBusySuggestion(null)
  }

  // Acting on the photos themselves. The point is to fix what you notice while
  // auditing — a duplicate, a stray shot — without leaving the group and
  // hunting for the file in the library.
  const movePhotos = async (destFolder) => {
    const paths = [...selPhotos]
    setMovePicker(false)
    if (!paths.length) return
    await post('/api/admin/batch/move', { paths, destFolder })
    setSelPhotos(new Set())
    setGroupVersion(v => v + 1)
  }

  // Delete is the recycle bin, not an unlink: the server moves the file to
  // Trash, so a misjudged face can be put back. The faces go with it, which is
  // why the group has to be refetched rather than patched locally.
  const deletePhotos = async () => {
    const paths = [...selPhotos]
    setConfirmDelete(false)
    if (!paths.length) return
    await post('/api/admin/batch/delete', { paths })
    setSelPhotos(new Set())
    setGroupVersion(v => v + 1)
  }

  const detach = async () => {
    if (!selFaces.size) return
    await post('/api/people/detach', { faceIds: [...selFaces] })
    setSelFaces(new Set())
    setGroupVersion(v => v + 1)
  }

  const rescan = async () => {
    await adminFetch('/api/faces/scan', token, { method: 'POST' })
    setTimeout(loadStatus, 800)
  }

  const yearOf = (unix) => unix ? new Date(unix * 1000).getFullYear() : null
  const span = (p) => {
    const a = yearOf(p.from), b = yearOf(p.to)
    if (!a) return null
    return a === b ? `${a}` : `${a}–${b}`
  }

  // Two different problems, two different fixes — saying "needs the ML sidecar"
  // when the sidecar is up and only the face model is missing sends you looking
  // in the wrong place.
  if (status && !status.configured) return (
    <div className="status muted">
      Face grouping needs the ML sidecar. Set <code>ML_URL</code> in docker-compose.yml and rebuild it.
    </div>
  )
  if (status && !status.enabled) return (
    <div className="status muted">
      The ML sidecar is running but has no face model — smart search still works.
      Rebuild it with <code>docker compose build photoshare-ml</code> and check its
      log for <code>[faces] unavailable</code>.
    </div>
  )
  if (!people) return <div className="status"><div className="spinner" /><span>Loading…</span></div>

  return (
    <div className="memories-view">
      <div className="memories-head">
        <h2 className="trash-title"><UserIcon size={18} /> People</h2>
        <span className="memories-sub">
          {status?.running
            ? `Scanning photos for faces… ${status.done?.toLocaleString?.() ?? 0} of ${status.total?.toLocaleString?.() ?? 0}`
            : `${people.length} group${people.length === 1 ? '' : 's'} from ${(status?.faces || 0).toLocaleString()} face${status?.faces === 1 ? '' : 's'}`}
        </span>
        {token && !status?.running && (
          <button className="trash-select-btn" onClick={rescan}>Scan for new faces</button>
        )}
      </div>

      {!people.length && !status?.running && (
        <div className="status muted">
          No groups yet. {status?.scanned ? 'Nothing was grouped — faces need to appear in at least ' + (status.minGroup || 3) + ' photos.' : 'Run a scan to get started.'}
        </div>
      )}

      {/* Suggested merges. The clusterer splits one person across ages on
          purpose — a threshold loose enough to bridge a childhood merges
          strangers instead — so the gap is closed here, by showing two faces
          and letting you decide. Nothing merges on its own. */}
      {token && suggestions.length > 0 && (
        <div className="suggest-wrap">
          <div className="memories-head suggest-head">
            <h3 className="trash-title">Same person?</h3>
            <span className="memories-sub">
              {suggestions.length} pair{suggestions.length === 1 ? ' looks' : 's look'} alike
            </span>
          </div>
          <div className="suggest-list">
            {suggestions.map(sg => {
              const busy = busySuggestion === `${sg.a}|${sg.b}`
              return (
                <div key={`${sg.a}|${sg.b}`} className={`suggest-card ${busy ? 'suggest-busy' : ''}`}>
                  <div className="suggest-faces">
                    {[['a', sg.aCover, sg.aName, sg.aCount, sg.aYears],
                      ['b', sg.bCover, sg.bName, sg.bCount, sg.bYears]].map(([k, cover, name, count, years]) => (
                      <div key={k} className="suggest-side">
                        <button
                          className="suggest-face"
                          title="Open this group"
                          onClick={() => setOpenId(k === 'a' ? sg.a : sg.b)}
                        >
                          <img src={`/api/faces/crop?id=${encodeURIComponent(cover)}&size=160`} alt="" loading="lazy" />
                        </button>
                        <span className={`suggest-name ${name ? '' : 'person-unnamed'}`}>{name || 'Unnamed'}</span>
                        {/* The date spans are usually what settles it: two faces
                            can look alike, but the years tell you whether it can
                            be the same child. */}
                        <span className="suggest-meta">{count} photo{count === 1 ? '' : 's'}{years ? ` · ${years}` : ''}</span>
                      </div>
                    ))}
                  </div>
                  {/* Naming here saves finding the merged group afterwards,
                      which is the whole reason you were merging. Optional —
                      leave it blank and the result is unnamed, as before. */}
                  <input
                    className="adm-input suggest-name-input"
                    value={suggestNames[`${sg.a}|${sg.b}`] ?? defaultSuggestName(sg)}
                    placeholder="Name them (optional)"
                    disabled={busy}
                    onChange={e => setSuggestNames(prev => ({ ...prev, [`${sg.a}|${sg.b}`]: e.target.value }))}
                    onKeyDown={e => { if (e.key === 'Enter') acceptSuggestion(sg) }}
                  />
                  <div className="suggest-actions">
                    <button className="sel-bar-action" disabled={busy} onClick={() => acceptSuggestion(sg)}>
                      Same person
                    </button>
                    <button className="trash-select-btn" disabled={busy} onClick={() => rejectSuggestion(sg)}>
                      Not the same
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Groups. Tick two or more and merge them — that is how one person's
          different ages become a single person. */}
      <div className="people-grid">
        {people.map(p => (
          <div key={p.id} className={`person-card ${picked.has(p.id) ? 'person-picked' : ''}`}>
            <button className="person-cover" onClick={() => setOpenId(openId === p.id ? null : p.id)} title={`${p.count} photos`}>
              <img src={`/api/faces/crop?id=${encodeURIComponent(p.cover)}`} alt="" loading="lazy" />
            </button>
            <div className="person-meta">
              {naming === p.id ? (
                <input
                  className="adm-input person-name-input"
                  autoFocus
                  value={nameText}
                  placeholder="Name"
                  onChange={e => setNameText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') saveName(p.id); if (e.key === 'Escape') setNaming(null) }}
                  onBlur={() => saveName(p.id)}
                />
              ) : (
                <button
                  className={`person-name ${p.named ? '' : 'person-unnamed'}`}
                  onClick={() => { if (!token) return; setNaming(p.id); setNameText(p.name || '') }}
                  title={token ? 'Name this person' : undefined}
                >{p.name || 'Add name'}</button>
              )}
              <span className="person-count">{p.count} photo{p.count === 1 ? '' : 's'}{span(p) ? ` · ${span(p)}` : ''}</span>
            </div>
            {token && (
              <label className="person-pick" title="Pick to merge">
                <input
                  type="checkbox"
                  checked={picked.has(p.id)}
                  onChange={() => setPicked(prev => { const n = new Set(prev); n.has(p.id) ? n.delete(p.id) : n.add(p.id); return n })}
                />
              </label>
            )}
          </div>
        ))}
      </div>

      {mergePrompt && (
        <ConfirmDialog
          title={`Merge with ${mergePrompt.other.name}?`}
          body={`There is already a person called ${mergePrompt.other.name}, in ${mergePrompt.other.count} photo${mergePrompt.other.count === 1 ? '' : 's'}. Merge this group into them? If they are different people, give this one a different name instead.`}
          confirmLabel="Merge"
          icon={<UserIcon size={30} />}
          danger={false}
          onConfirm={confirmNameMerge}
          onClose={() => setMergePrompt(null)}
        />
      )}

      {picked.size > 0 && (
        <div className="trash-selbar">
          <button className="sel-bar-close" onClick={() => setPicked(new Set())} title="Clear"><CloseIcon size={14} /></button>
          <span className="sel-bar-count">{picked.size} group{picked.size === 1 ? '' : 's'} picked</span>
          <button className="sel-bar-action" disabled={picked.size < 2} onClick={mergePicked}>
            Merge into one person
          </button>
        </div>
      )}

      {/* Auditing one group. Crops are large enough to actually judge by, and
          each face carries the photo and date it came from — a face alone is
          often not enough to decide, but "the beach trip, 2019" usually is. */}
      {/* In front, not below. As a panel appended after the grid, its position
          depended on how many people you had: fine with three, several screens
          down with a hundred. A dialog over the grid is the same distance from
          the cover you clicked no matter how many groups exist. Portalled to
          body so no ancestor's overflow or stacking context can clip it. */}
      {openId && ReactDOM.createPortal(
        <div className="adm-overlay person-overlay" onClick={() => setOpenId(null)}>
          <div className="person-modal" onClick={e => e.stopPropagation()}>
          <div className="memories-head person-modal-head">
            <h3 className="trash-title">{people.find(p => p.id === openId)?.name || 'Unnamed group'}</h3>
            <span className="memories-sub">
              {selFaces.size
                ? `${selFaces.size} of ${groupFaces.length} selected`
                : selPhotos.size
                  ? `${selPhotos.size} of ${groupPhotos.length} selected`
                  : `${groupPhotos.length} photo${groupPhotos.length === 1 ? '' : 's'} · ${groupFaces.length} face${groupFaces.length === 1 ? '' : 's'}`}
            </span>
            {/* Crops to judge identity by, whole frames to judge context by.
                Both are needed: a face alone often isn't enough to tell a
                cousin from a sibling, and the photo around it usually is. */}
            <div className="type-chips face-mode-toggle" role="tablist">
              {[['faces', 'Faces'], ['photos', 'Photos']].map(([val, label]) => (
                <button
                  key={val}
                  role="tab"
                  aria-selected={mode === val}
                  className={`type-chip ${mode === val ? 'type-chip-on' : ''}`}
                  // Leaving the crops drops the selection with them: the
                  // per-face actions aren't reachable from the photo grid, and
                  // an invisible selection driving a visible action bar is how
                  // you detach the wrong faces.
                  onClick={() => { setMode(val); if (val !== 'faces') setSelFaces(new Set()); if (val !== 'photos') setSelPhotos(new Set()) }}
                >{label}</button>
              ))}
            </div>
            {token && mode === 'faces' && groupFaces.length > 0 && (
              <button className="trash-select-btn" onClick={() =>
                setSelFaces(selFaces.size === groupFaces.length ? new Set() : new Set(groupFaces.map(f => f.id)))
              }>{selFaces.size === groupFaces.length ? 'Clear' : 'Select all'}</button>
            )}
            {token && mode === 'photos' && groupPhotos.length > 0 && (
              <button className="trash-select-btn" onClick={() =>
                setSelPhotos(selPhotos.size === groupPhotos.length ? new Set() : new Set(groupPhotos.map(it => it.path)))
              }>{selPhotos.size === groupPhotos.length ? 'Clear' : 'Select all'}</button>
            )}
            <button className="trash-select-btn" onClick={() => setOpenId(null)}>Close</button>
          </div>

          {/* Only this scrolls, so the header and the selection bar stay put
              while you work through a group of a few hundred faces. */}
          <div className="person-modal-body">
          {mode === 'photos' && (
            <div className="memories-grid">
              {groupPhotos.map(it => (
                <button
                  key={it.path}
                  className={`memories-cell ${selPhotos.has(it.path) ? 'photo-cell-sel' : ''}`}
                  title={token ? `${it.path} — click to select, double-click to open` : it.path}
                  onClick={() => token
                    ? setSelPhotos(prev => { const n = new Set(prev); n.has(it.path) ? n.delete(it.path) : n.add(it.path); return n })
                    : onOpen({ name: it.name, path: it.path, isVideo: false })}
                  onDoubleClick={() => onOpen({ name: it.name, path: it.path, isVideo: false })}>
                  <img src={`/api/thumb?path=${encodeURIComponent(it.path)}`} alt={it.name} loading="lazy" />
                  {it.taken > 0 && <span className="face-photo-date">{new Date(it.taken * 1000).toLocaleDateString()}</span>}
                  {it.faces > 1 && <span className="face-photo-count" title={`${it.faces} faces in this photo were grouped here`}>{it.faces}×</span>}
                  {selPhotos.has(it.path) && <span className="face-tick">✓</span>}
                </button>
              ))}
            </div>
          )}

          <div className="face-review" hidden={mode !== 'faces'}>
            {groupFaces.map(f => (
              <div key={f.id} className={`face-cell ${selFaces.has(f.id) ? 'face-cell-sel' : ''}`}>
                <button
                  className="face-crop"
                  title={token ? 'Click to select · double-click to open the photo' : f.path}
                  onClick={() => token
                    ? setSelFaces(prev => { const n = new Set(prev); n.has(f.id) ? n.delete(f.id) : n.add(f.id); return n })
                    : onOpen({ name: f.name, path: f.path, isVideo: false })}
                  onDoubleClick={() => onOpen({ name: f.name, path: f.path, isVideo: false })}
                >
                  <img src={`/api/faces/crop?id=${encodeURIComponent(f.id)}&size=240`} alt="" loading="lazy" />
                  {selFaces.has(f.id) && <span className="face-tick">✓</span>}
                </button>
                <div className="face-meta">
                  <span className="face-file" title={f.path}>{f.path.split('/').slice(-2).join('/')}</span>
                  {f.taken > 0 && <span className="face-date">{new Date(f.taken * 1000).toLocaleDateString()}</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Actions on a selection: say who they are, or push them out. */}
          {token && selFaces.size > 0 && (
            <div className="trash-selbar">
              <button className="sel-bar-close" onClick={() => setSelFaces(new Set())} title="Clear"><CloseIcon size={14} /></button>
              <span className="sel-bar-count">{selFaces.size} face{selFaces.size === 1 ? '' : 's'}</span>
              <select
                className="sort-select"
                value=""
                onChange={e => { if (e.target.value) assignTo(e.target.value) }}
                title="Move these faces to another person"
              >
                <option value="">Move to…</option>
                {people.filter(p => p.id !== openId && p.named).map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
                <option value="__new__">New person…</option>
              </select>
              <button className="sel-bar-action sel-bar-danger" onClick={detach}>
                Remove from this person
              </button>
            </div>
          )}

          {/* Photo actions. Deliberately a different bar from the face one:
              these act on files, not on the grouping. */}
          {token && mode === 'photos' && selPhotos.size > 0 && (
            <div className="trash-selbar">
              <button className="sel-bar-close" onClick={() => setSelPhotos(new Set())} title="Clear"><CloseIcon size={14} /></button>
              <span className="sel-bar-count">{selPhotos.size} photo{selPhotos.size === 1 ? '' : 's'}</span>
              <button className="sel-bar-action" onClick={() => setMovePicker(true)}>Move to…</button>
              <button className="sel-bar-action sel-bar-danger" onClick={() => setConfirmDelete(true)}>
                Delete
              </button>
            </div>
          )}
          </div>
          </div>
          {movePicker && (
            <FolderPicker
              title="Move to…"
              confirmLabel="Move here"
              onConfirm={movePhotos}
              onClose={() => setMovePicker(false)}
            />
          )}

          {confirmDelete && (
            <ConfirmDialog
              title={`Delete ${selPhotos.size} photo${selPhotos.size === 1 ? '' : 's'}?`}
              body={`${selPhotos.size === 1 ? 'It goes' : 'They go'} to the Recycle Bin, and can be restored from there. ${selPhotos.size === 1 ? 'The face in it leaves' : 'The faces in them leave'} this person too.`}
              confirmLabel="Delete"
              onConfirm={deletePhotos}
              onClose={() => setConfirmDelete(false)}
            />
          )}
        </div>,
        document.body
      )}
    </div>
  )
}

// ── FavoritesView ─────────────────────────────────────────────────────────────
//
// Starred photos, gathered from anywhere in the library. Unlike pinned folders
// (localStorage, per browser) these live on the server, so the list is the same
// on every device and survives clearing site data.

function FavoritesView({ onOpen, onItems, version }) {
  const [items, setItems]   = useState(null)
  const [error, setError]   = useState(null)

  useEffect(() => {
    let alive = true
    fetch('/api/favorites', { credentials: 'same-origin' })
      .then(r => r.ok ? r.json() : Promise.reject(new Error(`Server error ${r.status}`)))
      .then(d => { if (alive) { setItems(d.items || []); setError(null) } })
      .catch(e => { if (alive) setError(e.message) })
    return () => { alive = false }
  }, [version])

  // Let the viewer page through these the way it does a folder.
  useEffect(() => { if (items) onItems?.(items) }, [items, onItems])
  useEffect(() => () => onItems?.(null), [onItems])

  if (error) return <div className="status muted">Couldn't load favorites: {error}</div>
  if (!items) return <div className="status"><div className="spinner" /><span>Loading…</span></div>
  if (!items.length) return (
    <div className="status muted">
      Nothing starred yet — open a photo and press the star to keep it here.
    </div>
  )

  return (
    <div className="memories-view">
      <div className="memories-head">
        <h2 className="trash-title"><StarIcon size={18} filled /> Favorites</h2>
        <span className="memories-sub">{items.length.toLocaleString()} item{items.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="memories-grid">
        {items.map(it => (
          <button key={it.path} className="memories-cell" title={it.path}
            onClick={() => onOpen({ name: it.name, path: it.path, isVideo: it.isVideo })}>
            <img src={`/api/thumb?path=${encodeURIComponent(it.path)}`} alt={it.name} loading="lazy" />
            {it.isVideo && <span className="memories-play"><PlayIcon size={14} /></span>}
          </button>
        ))}
      </div>
    </div>
  )
}

// ── PrivateView ───────────────────────────────────────────────────────────────
//
// Everything tagged "Only Me", gathered from across the library. Tagged items
// are deliberately absent from ordinary browsing — this is the one place they
// appear, which is the point: nothing private goes past while you're scrolling
// a folder with someone watching.

function PrivateView({ onOpen, onItems, version, onUnlock, onNavigate }) {
  const [data, setData]   = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    fetch('/api/private', { credentials: 'same-origin' })
      .then(r => r.ok ? r.json() : Promise.reject(new Error(`Server error ${r.status}`)))
      .then(d => { if (alive) { setData(d); setError(null) } })
      .catch(e => { if (alive) setError(e.message) })
    return () => { alive = false }
  }, [version])

  const items = data?.items || null
  // Only the files can be paged through in the viewer; folders aren't media.
  const media = items ? items.filter(i => !i.isDir) : null
  useEffect(() => { if (media) onItems?.(media) }, [media, onItems])
  useEffect(() => () => onItems?.(null), [onItems])

  if (error) return <div className="status muted">Couldn't load private items: {error}</div>
  if (!items) return <div className="status"><div className="spinner" /><span>Loading…</span></div>
  if (!items.length) return (
    <div className="status muted">
      Nothing is private yet — open a photo and press the lock to hide it from everyone else.
    </div>
  )

  return (
    <div className="memories-view">
      <div className="memories-head">
        <h2 className="trash-title"><LockIcon size={18} /> Private</h2>
        <span className="memories-sub">
          {items.length.toLocaleString()} item{items.length !== 1 ? 's' : ''}
          {data.totalSize > 0 && ` · ${fmtBytes(data.totalSize)}`}
          {' · '}hidden from everyone else
        </span>
      </div>
      <div className="memories-grid">
        {items.map(it => (
          <div key={it.path} className="private-cell-wrap">
            <button
              className="memories-cell"
              title={it.path}
              onClick={() => it.isDir ? onNavigate?.(it.path) : onOpen({ name: it.name, path: it.path, isVideo: it.isVideo })}
            >
              {it.isDir
                ? <span className="private-folder"><FolderIcon size={26} /><span className="private-folder-name">{it.name}</span></span>
                : <img src={`/api/thumb?path=${encodeURIComponent(it.path)}`} alt={it.name} loading="lazy" />}
              {it.isVideo && <span className="memories-play"><PlayIcon size={14} /></span>}
            </button>
            <button
              className="private-unlock"
              title={`Unlock — make "${it.name}" visible to everyone again`}
              onClick={() => onUnlock(it.path)}
            ><UnlockIcon size={13} /></button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── DuplicatesView ────────────────────────────────────────────────────────────

// scopePath: when set, checks only that folder instead of the whole library.
// onClose / recursive apply to the scoped mode.
function DuplicatesView({ scopePath = null, recursive = false, onClose = null, onToggleRecursive = null }) {
  const scoped = scopePath !== null
  const { token }               = useContext(AdminCtx)
  const [data, setData]         = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [status, setStatus]     = useState(null)
  const [progress, setProgress] = useState(null) // {phase, processed, total}
  const [selected, setSelected] = useState(() => new Set()) // paths picked for cleanup
  const pollRef = useRef(null)

  const toggleSelected = (path) => setSelected(prev => {
    const next = new Set(prev)
    if (next.has(path)) next.delete(path); else next.add(path)
    return next
  })

  // Scanning hashes the whole library, so starting one is an admin-only POST.
  // Reading status stays a plain GET that never kicks off work.
  const applyState = (d) => {
    if (d.error) { stopPoll(); setError(d.error); setLoading(false); return }
    if (d.scanning) {
      setProgress({ phase: d.phase, processed: d.processed, total: d.total })
      setLoading(true)
      if (!pollRef.current) pollRef.current = setInterval(pollStatus, 1500)
    } else {
      stopPoll(); setData(d); setProgress(null); setLoading(false)
    }
  }

  const pollStatus = () => {
    fetch('/api/duplicates', { credentials: 'same-origin' })
      .then(r => { if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json() })
      .then(applyState)
      .catch(e => { stopPoll(); setError(e.message); setLoading(false) })
  }

  // A folder check is small enough to answer in one request.
  const runFolderScan = () => {
    setLoading(true)
    adminFetch('/api/duplicates/folder', token, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: scopePath, recursive }),
    })
      .then(r => { if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json() })
      .then(applyState)
      .catch(e => { stopPoll(); setError(e.message); setLoading(false) })
  }

  const startScan = (rescan) => {
    setLoading(true)
    adminFetch('/api/duplicates/scan', token, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rescan: !!rescan }),
    })
      .then(r => { if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json() })
      .then(pollStatus)
      .catch(e => { stopPoll(); setError(e.message); setLoading(false) })
  }

  const stopPoll = () => { if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null } }

  const scan = () => {
    setData(null); setError(null); setProgress(null); setSelected(new Set()); setLoading(true)
    if (scoped) runFolderScan(); else startScan(true)
  }

  // Re-check when the scoped folder changes, so browsing elsewhere and
  // re-opening the check doesn't show the previous folder's results.
  useEffect(() => {
    if (scoped) { runFolderScan(); return stopPoll }
    // Read what the server already has; only an admin may start the first scan.
    fetch('/api/duplicates', { credentials: 'same-origin' })
      .then(r => { if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json() })
      .then(d => {
        const empty = !d.scanning && !(d.groups?.length || d.similar?.length)
        if (empty && token) startScan(false); else applyState(d)
      })
      .catch(e => { stopPoll(); setError(e.message); setLoading(false) })
    return stopPoll
  }, [scopePath, recursive])

  const doDelete = async (file, tok) => {
    await adminFetch(`/api/admin/delete?path=${encodeURIComponent(file.path)}`, tok, { method: 'DELETE' })
    const drop = list => (list || [])
      .map(g => ({ ...g, files: g.files.filter(f => f.path !== file.path) }))
      .filter(g => g.files.length > 1)
    setData(prev => ({ ...prev, groups: drop(prev.groups), similar: drop(prev.similar) }))
    setStatus('✓ Moved to trash')
    setTimeout(() => setStatus(null), 2000)
  }

  const trash = (file) => doDelete(file, token)

  const exactGroups   = data?.groups  || []
  const similarGroups = data?.similar || []
  const totalExtras   = [...exactGroups, ...similarGroups]
    .reduce((n, g) => n + g.files.filter(f => !f.best).length, 0)

  // Trash every copy in a group except the recommended keeper. The server
  // decides which one that is, so the UI can't disagree with it.
  const resolve = async (body, label) => {
    const r = await adminFetch('/api/duplicates/resolve', token, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!r?.ok) { setStatus('⚠ Cleanup failed'); setTimeout(() => setStatus(null), 3000); return }
    const res = await r.json()
    setStatus(`✓ ${res.trashed} file${res.trashed === 1 ? '' : 's'} moved to trash · ${fmtBytes(res.freed)} freed${label}`)
    setTimeout(() => setStatus(null), 4000)
    scan() // results now reference trashed files — re-scan for a fresh picture
  }

  const resolveGroup = (group) => resolve({ groups: [group.hash], kind: group.kind }, '')

  const trashSelected = () => {
    if (!window.confirm(
      `Move ${selected.size} selected file${selected.size === 1 ? '' : 's'} to the trash?\n\n` +
      `Nothing is permanently deleted — everything goes to the recycle bin, ` +
      `where you can restore it.`
    )) return
    resolve({ paths: [...selected] }, '')
  }

  const cleanAll = () => {
    if (!window.confirm(
      `Move ${totalExtras} duplicate file${totalExtras === 1 ? '' : 's'} to the trash?\n\n` +
      `The best copy in each group is kept. Nothing is permanently deleted — ` +
      `everything goes to the recycle bin, where you can restore it.`
    )) return
    resolve({ all: true }, '')
  }

  const cancelScan = () => {
    adminFetch('/api/duplicates/cancel', token, { method: 'POST' })
      .catch(() => {})
    setStatus('Canceling…')
  }

  return (
    <div className="trash-view">
      <div className="trash-header">
        <span className="trash-title">
          <CopyIcon size={16} />
          {scoped
            ? <>Duplicates in <span className="dup-scope">{scopePath ? scopePath.split('/').pop() : 'All Photos'}</span></>
            : 'Duplicate Finder'}
        </span>
        {data && (
          <span className="trash-count">
            {exactGroups.length} exact
            {similarGroups.length > 0 && ` · ${similarGroups.length} similar`}
            {data.totalWaste > 0 && ` · ${fmtBytes(data.totalWaste)} wasted`}
            {scoped && data.scanned != null && ` · ${data.scanned} file${data.scanned === 1 ? '' : 's'} checked`}
          </span>
        )}
        {!loading && token && selected.size > 0 && (
          <button className="trash-empty-btn" onClick={trashSelected}>
            <TrashIcon size={13} /> Trash selected ({selected.size})
          </button>
        )}
        {!loading && token && totalExtras > 0 && (
          <button className="trash-empty-btn" onClick={cleanAll}>
            <TrashIcon size={13} /> Trash all {totalExtras} extras
          </button>
        )}
        {/* Scanning and cancelling are admin-only server-side, so don't offer
            them to a viewer who would just get a 403. */}
        {!loading && token && (
          <button className="trash-empty-btn" onClick={scan} style={{background:'none',borderColor:'#3730a3',color:'#a5b4fc'}}><RefreshIcon size={13} /> Re-scan</button>
        )}
        {loading && !scoped && token && (
          <button className="trash-empty-btn" onClick={cancelScan} style={{background:'none',borderColor:'#52525b',color:'#a1a1aa'}}>Cancel</button>
        )}
        {onToggleRecursive && (
          <button className="trash-empty-btn" onClick={onToggleRecursive}
            style={{background:'none', borderColor: recursive ? '#3730a3' : '#52525b', color: recursive ? '#a5b4fc' : '#a1a1aa'}}
            title={recursive ? 'Checking this folder and everything inside it' : 'Checking this folder only — click to include subfolders'}>
            <FolderIcon size={13} /> {recursive ? 'Including subfolders' : 'This folder only'}
          </button>
        )}
        {onClose && (
          <button className="trash-empty-btn" onClick={onClose} style={{background:'none',borderColor:'#52525b',color:'#a1a1aa'}}><CloseIcon size={13} /> Back to folder</button>
        )}
        {status && <span className="batch-status">{status}</span>}
      </div>

      {loading && (
        <div className="status">
          <div className="spinner" />
          <span>
            {progress?.phase === 'hashing' && progress.total > 0
              ? `Comparing files… ${progress.processed} / ${progress.total}`
              : progress?.phase === 'comparing' && progress.total > 0
                ? `Looking for similar photos… ${progress.processed} / ${progress.total}`
                : progress?.phase === 'sampling'
                  ? 'Fingerprinting candidates…'
                  : 'Scanning library… this may take a while on large libraries.'}
          </span>
        </div>
      )}

      {error && <div className="status error">⚠ {error}</div>}
      {!loading && !error && exactGroups.length === 0 && similarGroups.length === 0 && (
        <div className="status muted">
          ✓ No duplicates or similar photos {scoped ? 'in this folder' : 'found'}.
          {scoped && !recursive && ' (subfolders not checked)'}
        </div>
      )}

      {!loading && !error && exactGroups.length > 0 && (
        <div className="dup-section-title">Exact duplicates <span className="muted">· byte-for-byte identical</span></div>
      )}
      {!loading && !error && exactGroups.map(group => renderGroup(group))}

      {!loading && !error && similarGroups.length > 0 && (
        <div className="dup-section-title">
          Similar photos <span className="muted">· same picture, different size or quality</span>
        </div>
      )}
      {!loading && !error && similarGroups.map(group => renderGroup(group))}
    </div>
  )

  function renderGroup(group) {
    const isSimilar = group.kind === 'similar'
    const extras = group.files.filter(f => !f.best).length
    return (
      <div key={group.hash} className="dup-group">
        <div className="dup-group-header">
          {isSimilar ? (
            <>
              <span className="dup-similarity">{group.similarity}% match</span>
              <span className="dup-waste">· {fmtBytes(group.size)} recoverable</span>
            </>
          ) : (
            <>
              <span className="dup-size">{fmtBytes(group.size)} each</span>
              <span className="dup-waste">· {fmtBytes(group.size * (group.files.length - 1))} wasted</span>
            </>
          )}
          {token && extras > 0 && (
            <button className="dup-resolve-btn" onClick={() => resolveGroup(group)}>
              <TrashIcon size={12} /> Keep best, trash {extras}
            </button>
          )}
        </div>
        <div className="dup-files">
          {group.files.map(file => (
            <div key={file.path} className={`dup-file ${file.best ? 'dup-keep' : ''} ${selected.has(file.path) ? 'dup-selected' : ''}`}>
              {!file.best && token && (
                <input
                  type="checkbox"
                  className="dup-check"
                  checked={selected.has(file.path)}
                  onChange={() => toggleSelected(file.path)}
                  title="Select for cleanup"
                />
              )}
              <div className="dup-thumb-wrap">
                {(isImageExt(file.name) || isVideoExt(file.name)) && (
                  <img className="dup-thumb" src={`/api/thumb?path=${encodeURIComponent(file.path)}`} alt={file.name} loading="lazy" />
                )}
                {file.best && <div className="dup-keep-badge">Keep</div>}
              </div>
              <div className="dup-info">
                <div className="dup-name">{file.name}</div>
                <div className="dup-path"><FolderIcon size={11} /> {file.path.split('/').slice(0, -1).join('/') || 'root'}</div>
                <div className="dup-date">
                  <CalendarIcon size={11} /> {file.mod}
                  {file.width > 0 && <span className="dup-dims"> · {file.width}×{file.height}</span>}
                  {file.copies > 1 && <span className="dup-dims"> · {file.copies} copies</span>}
                </div>
              </div>
              {!file.best && token && (
                <button className="trash-btn-purge" onClick={() => trash(file)}><TrashIcon size={14} /> Delete</button>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }
}

// Helper to check extension without Go backend
const isImageExt = n => /\.(jpg|jpeg|png|gif|webp|bmp|tiff|tif|heic|heif)$/i.test(n)
const isVideoExt = n => /\.(mp4|mkv|mov|avi|wmv|webm|m4v|flv|ts)$/i.test(n)

// ── TrashView ─────────────────────────────────────────────────────────────────

// ── EmptyTrashConfirm — double warning with 10s countdown ─────────────────────

function EmptyTrashConfirm({ onConfirm, onClose }) {
  const [secs, setSecs] = useState(10)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (secs <= 0) return
    const t = setTimeout(() => setSecs(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [secs])

  const confirm = async () => {
    setBusy(true)
    await onConfirm()
    setBusy(false)
  }

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal adm-confirm" onClick={e => e.stopPropagation()}>
        <div className="adm-modal-icon"><WarnIcon size={30} /></div>
        <h2 className="adm-modal-title">Empty Trash Forever?</h2>
        <p className="adm-confirm-name">Every file in the trash will be permanently deleted.</p>
        <p className="adm-warn">This action is irreversible. There is no way to recover these files.</p>

        {secs > 0 ? (
          <div className="empty-trash-countdown">
            Please wait <strong>{secs}s</strong> before confirming…
          </div>
        ) : (
          <p className="adm-warn" style={{color:'#4ade80'}}>✓ You can now confirm deletion.</p>
        )}

        <div className="adm-btns" style={{marginTop:14}}>
          <button className="adm-btn" onClick={onClose} disabled={busy}>Cancel</button>
          <button
            className="adm-btn adm-btn-danger"
            onClick={confirm}
            disabled={secs > 0 || busy}
            style={{opacity: secs > 0 ? 0.35 : 1}}
          >
            {busy ? 'Deleting…' : <><TrashIcon size={14} /> Delete Forever</>}
          </button>
        </div>
      </div>
    </div>
  )
}

// ConfirmDialog — a plain yes/no stop for a destructive action, styled like the
// delete-file confirm. (Emptying the whole bin has its own countdown dialog;
// this is for the smaller, reversible-in-principle case of a selection.)
function ConfirmDialog({ title, body, confirmLabel, onConfirm, onClose, icon = null, danger = true }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return ReactDOM.createPortal(
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal adm-confirm" onClick={e => e.stopPropagation()}>
        <div className={`adm-modal-icon ${danger ? 'adm-danger-icon' : ''}`}>{icon || <TrashIcon size={30} />}</div>
        <h2 className="adm-modal-title">{title}</h2>
        {/* adm-warn is red — right for a delete, wrong for a merge. */}
        <p className={danger ? 'adm-warn' : 'adm-modal-sub'}>{body}</p>
        <div className="adm-btns">
          <button className="adm-btn" onClick={onClose}>Cancel</button>
          <button className={`adm-btn ${danger ? 'adm-btn-danger' : 'adm-btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.body
  )
}

function TrashView() {
  const { token } = useContext(AdminCtx)
  const [items, setItems]             = useState([])
  const [loading, setLoading]         = useState(true)
  const [status, setStatus]           = useState(null)
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false)
  const [sel, setSel] = useState(() => new Set())
  const [purgeConfirm, setPurgeConfirm] = useState(false)

  const load = () => {
    setLoading(true)
    fetch('/api/trash').then(r => r.json())
      .then(data => {
        const list = data || []
        setItems(list)
        // Drop anything that has left the bin, so the count can't claim more
        // than is actually selectable.
        setSel(prev => {
          const names = new Set(list.map(i => i.name))
          const next = new Set([...prev].filter(n => names.has(n)))
          return next.size === prev.size ? prev : next
        })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  const toggleSel = (name, e) => {
    // ⌘/Ctrl-click and plain click behave the same here: the checkbox is the
    // only way in, so every click is an explicit toggle.
    e?.stopPropagation?.()
    setSel(prev => { const n = new Set(prev); n.has(name) ? n.delete(name) : n.add(name); return n })
  }
  const selectAll = () => setSel(new Set(items.map(i => i.name)))
  const clearSel  = () => setSel(new Set())

  useEffect(() => { load() }, [])

  const toast = (msg) => { setStatus(msg); setTimeout(() => setStatus(null), 3000) }

  // Runs the actual action with a token (either existing admin token or temp from password prompt)
  const runAction = async (tok, action) => {
    if (action.type === 'restore') {
      const r = await adminFetch('/api/trash/restore', tok, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: action.item.name, originalPath: action.item.originalPath })
      })
      if (r.ok) { toast(`✓ Restored to ${action.item.originalPath || 'root'}`); load() }
      else toast('Restore failed: ' + await r.text())
    } else if (action.type === 'purge') {
      await adminFetch(`/api/trash/purge?file=${encodeURIComponent(action.item.name)}`, tok, { method: 'DELETE' })
      toast('✓ Permanently deleted'); load()
    } else if (action.type === 'purge-all') {
      await adminFetch('/api/trash/purge-all', tok, { method: 'DELETE' })
      toast('✓ Trash emptied'); load()
    } else if (action.type === 'restore-many') {
      const picked = items.filter(i => sel.has(i.name))
      const r = await adminFetch('/api/trash/restore', tok, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: picked.map(i => ({ name: i.name, originalPath: i.originalPath })) })
      })
      if (!r.ok) { toast('Restore failed: ' + await r.text()); return }
      const d = await r.json()
      const failed = d.errors?.length || 0
      toast(failed
        ? `Restored ${d.restored}, ${failed} failed`
        : `✓ Restored ${d.restored} item${d.restored === 1 ? '' : 's'}`)
      clearSel(); load()
    } else if (action.type === 'purge-many') {
      const qs = [...sel].map(n => `file=${encodeURIComponent(n)}`).join('&')
      const r = await adminFetch(`/api/trash/purge?${qs}`, tok, { method: 'DELETE' })
      toast(r.ok ? `✓ Permanently deleted ${sel.size} item${sel.size === 1 ? '' : 's'}` : 'Delete failed')
      clearSel(); load()
    }
  }

  const handle = (action) => {
    if (action.type === 'purge-many') {
      // Permanent and plural — worth a stop, same as Empty Trash.
      setPurgeConfirm(true)
      return
    }
    if (action.type === 'purge-all') {
      // Always show the countdown warning first
      setShowEmptyConfirm(true)
      return
    }
    runAction(token, action)
  }

  const handleEmptyConfirmed = () => {
    setShowEmptyConfirm(false)
    runAction(token, { type: 'purge-all' })
  }

  return (
    <div className="trash-view">
      <div className="trash-header">
        <span className="trash-title"><TrashIcon size={16} /> Recycle Bin</span>
        <span className="trash-count">{items.length} item{items.length !== 1 ? 's' : ''}</span>
        {token && items.length > 0 && (
          <button className="trash-select-btn" onClick={sel.size === items.length ? clearSel : selectAll}>
            {sel.size === items.length ? 'Clear selection' : 'Select all'}
          </button>
        )}
        {token && items.length > 0 && (
          <button className="trash-empty-btn" onClick={() => handle({ type: 'purge-all' })}>
            Empty Trash
          </button>
        )}
        {status && <span className="batch-status">{status}</span>}
      </div>

      {loading && <div className="status"><div className="spinner" /><span>Loading…</span></div>}
      {!loading && items.length === 0 && <div className="status muted">Trash is empty.</div>}

      {!loading && items.length > 0 && (
        <div className="trash-list">
          {items.map(item => (
            <div key={item.name} className={`trash-item ${sel.has(item.name) ? 'trash-item-sel' : ''}`}>
              {token && (
                <label className="trash-check" onClick={e => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={sel.has(item.name)}
                    onChange={e => toggleSel(item.name, e)}
                    aria-label={`Select ${item.name}`}
                  />
                </label>
              )}
              <div className="trash-thumb-wrap">
                {(item.isImage || item.isVideo) ? (
                  <img className="trash-thumb" src={`/api/trash/thumb?file=${encodeURIComponent(item.name)}`} alt={item.name} loading="lazy" />
                ) : (
                  <div className="trash-thumb trash-thumb-folder"><FolderIcon size={28} /></div>
                )}
                {item.isVideo && <div className="playlist-video-badge"><PlayIcon size={10} /></div>}
              </div>

              <div className="trash-info">
                <div className="trash-name">{item.name}</div>
                {item.originalPath && <div className="trash-orig"><FolderIcon size={11} /> {item.originalPath}</div>}
                {item.deletedAt   && <div className="trash-date"><CalendarIcon size={11} /> {item.deletedAt}</div>}
                {item.size > 0    && <div className="trash-date"><HardDriveIcon size={11} /> {fmtBytes(item.size)}</div>}
              </div>

              {token && (
                <div className="trash-actions">
                  <button className="trash-btn-restore" onClick={() => handle({ type: 'restore', item })}><RestoreIcon size={14} /> Restore</button>
                  <button className="trash-btn-purge"   onClick={() => handle({ type: 'purge',   item })}><TrashIcon size={14} /> Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Selection bar — only while something is picked. */}
      {token && sel.size > 0 && (
        <div className="trash-selbar">
          <button className="sel-bar-close" onClick={clearSel} title="Clear selection"><CloseIcon size={14} /></button>
          <span className="sel-bar-count">{sel.size} selected</span>
          <button className="sel-bar-action" onClick={() => handle({ type: 'restore-many' })}>
            <RestoreIcon size={14} /> Restore
          </button>
          <button className="sel-bar-action sel-bar-danger" onClick={() => handle({ type: 'purge-many' })}>
            <TrashIcon size={14} /> Delete forever
          </button>
        </div>
      )}

      {purgeConfirm && (
        <ConfirmDialog
          title={`Delete ${sel.size} item${sel.size === 1 ? '' : 's'} forever?`}
          body="These files will be removed from the Recycle Bin permanently. This cannot be undone."
          confirmLabel="Delete forever"
          onConfirm={() => { setPurgeConfirm(false); runAction(token, { type: 'purge-many' }) }}
          onClose={() => setPurgeConfirm(false)}
        />
      )}

      {/* 10-second countdown warning for Empty Trash */}
      {showEmptyConfirm && (
        <EmptyTrashConfirm
          onConfirm={handleEmptyConfirmed}
          onClose={() => setShowEmptyConfirm(false)}
        />
      )}
    </div>
  )
}

// ── BatchRenameModal ──────────────────────────────────────────────────────────

function BatchRenameModal({ paths, onClose, onDone, adminToken }) {
  const [pattern, setPattern] = useState('{name}')
  const [start, setStart]     = useState(1)
  const [padding, setPadding] = useState(3)
  const [busy, setBusy]       = useState(false)

  const preview = paths.slice(0, 4).map((p, i) => {
    const base = p.split('/').pop()
    const ext  = base.includes('.') ? '.' + base.split('.').pop() : ''
    const name = base.slice(0, base.length - ext.length)
    const n    = String(start + i).padStart(padding, '0')
    const newName = pattern.replace('{n}', n).replace('{name}', name) + ext
    return { from: base, to: newName }
  })

  const execute = async (tok) => {
    setBusy(true)
    const r = await adminFetch('/api/admin/batch/rename', tok, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paths, pattern, start, padding })
    })
    setBusy(false)
    const d = await r.json()
    onDone(d.errors?.length || 0)
  }

  const submit = () => {
    if (adminToken) execute(adminToken)
  }

  return (
    <div className="adm-overlay" onClick={onClose}>
        <div className="adm-modal" style={{width:440}} onClick={e => e.stopPropagation()}>
          <div className="adm-modal-icon"><PencilIcon size={30} /></div>
          <h2 className="adm-modal-title">Batch Rename</h2>
          <p className="adm-modal-sub">{paths.length} file{paths.length !== 1 ? 's' : ''} selected</p>

          <div className="rename-fields">
            <label className="rename-label">Pattern
              <input className="adm-input" value={pattern} onChange={e => setPattern(e.target.value)} placeholder="{name}_{n}" />
              <span className="rename-hint">Use <code>{'{n}'}</code> for number, <code>{'{name}'}</code> for original name</span>
            </label>
            <div className="rename-row">
              <label className="rename-label">Start at
                <input className="adm-input" type="number" value={start} min={0} onChange={e => setStart(+e.target.value)} style={{width:80}} />
              </label>
              <label className="rename-label">Padding
                <input className="adm-input" type="number" value={padding} min={1} max={6} onChange={e => setPadding(+e.target.value)} style={{width:80}} />
              </label>
            </div>
          </div>

          {preview.length > 0 && (
            <div className="rename-preview">
              <div className="rename-preview-header">Preview</div>
              {preview.map((p, i) => (
                <div key={i} className="rename-preview-row">
                  <span className="rename-from">{p.from}</span>
                  <span className="rename-arrow">→</span>
                  <span className="rename-to">{p.to}</span>
                </div>
              ))}
              {paths.length > 4 && <div className="rename-more">+{paths.length - 4} more…</div>}
            </div>
          )}

          <div className="adm-btns" style={{marginTop:14}}>
            <button className="adm-btn" onClick={onClose} disabled={busy}>Cancel</button>
            <button className="adm-btn adm-btn-primary" onClick={submit} disabled={busy || !adminToken}>
              {busy ? 'Renaming…' : 'Rename'}
            </button>
          </div>
        </div>
    </div>
  )
}

// ── StatsModal ────────────────────────────────────────────────────────────────

function StatsModal({ onClose }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(d => { setStats(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal" style={{width:420}} onClick={e => e.stopPropagation()}>
        <div className="adm-modal-icon"><StatsIcon size={30} /></div>
        <h2 className="adm-modal-title">Storage Stats</h2>
        {loading && <div className="status"><div className="spinner" /> Loading…</div>}
        {stats && (
          <>
            {/* Disk usage bar */}
            {stats.diskTotal > 0 && (
              <div className="disk-bar-wrap">
                <div className="disk-bar-track">
                  <div className="disk-bar-used" style={{width: `${Math.round((stats.diskTotal - stats.diskFree) / stats.diskTotal * 100)}%`}} />
                  <div className="disk-bar-library" style={{width: `${Math.round(stats.totalSize / stats.diskTotal * 100)}%`}} />
                </div>
                <div className="disk-bar-legend">
                  <span><span className="disk-dot disk-dot-used"/>Disk used: {fmtBytes(stats.diskTotal - stats.diskFree)}</span>
                  <span><span className="disk-dot disk-dot-lib"/>Library: {fmtBytes(stats.totalSize)}</span>
                  <span style={{marginLeft:'auto'}}>Free: {fmtBytes(stats.diskFree)} / {fmtBytes(stats.diskTotal)}</span>
                </div>
              </div>
            )}

            <div className="stats-grid">
              <div className="stats-card"><div className="stats-val">{fmtBytes(stats.totalSize)}</div><div className="stats-lbl">Library Size</div></div>
              <div className="stats-card"><div className="stats-val">{stats.totalPhotos.toLocaleString()}</div><div className="stats-lbl">Photos</div></div>
              <div className="stats-card"><div className="stats-val">{stats.totalVideos.toLocaleString()}</div><div className="stats-lbl">Videos</div></div>
              <div className="stats-card"><div className="stats-val">{stats.totalFolders.toLocaleString()}</div><div className="stats-lbl">Folders</div></div>
            </div>
            <div className="stats-top-header">Largest Folders</div>
            <div className="stats-top-list">
              {stats.topFolders?.map((f, i) => (
                <div key={f.path} className="stats-top-row">
                  <span className="stats-rank">#{i+1}</span>
                  <span className="stats-folder-name">{f.path}</span>
                  <span className="stats-folder-files">{f.files.toLocaleString()} files</span>
                  <span className="stats-folder-size">{fmtBytes(f.size)}</span>
                </div>
              ))}
            </div>
          </>
        )}
        <div className="adm-btns" style={{marginTop:12}}>
          <button className="adm-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}

// ── PhotoCard ─────────────────────────────────────────────────────────────────

// Touch-first device. Read once: it's a property of the device, not the window.
const COARSE_POINTER = typeof window !== 'undefined' && !!window.matchMedia?.('(hover: none) and (pointer: coarse)').matches

function PhotoCard({ entry, onOpen, adminToken, selectMode, isSelected, onToggle, onDeleteRequest, focused, onFocus, selItems }) {
  const { onMouseEnter, onMouseLeave, onMouseMove, tooltip } = useMetaTooltip(entry.path)

  return (
    <button
      className={`card card-photo ${isSelected ? 'card-selected' : ''} ${focused ? 'card-grid-focus' : ''}`}
      data-sel-path={entry.path}
      onClick={(e) => {
        onFocus?.()
        const additive = e.metaKey || e.ctrlKey
        if (selectMode || additive || e.shiftKey) { e.preventDefault(); onToggle(entry.path, { shift: e.shiftKey, additive }); return }
        onOpen(entry)
      }}
      title={entry.name}
      style={{position:'relative'}}
      draggable={!!adminToken && !selectMode && !COARSE_POINTER}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseMove={onMouseMove}
      onDragStart={e => {
        // If this file is part of a multi-selection, drag all selected files
        const files = isSelected && selItems?.size > 1
          ? [...selItems].map(p => ({ path: p, name: p.split('/').pop() }))
          : [{ path: entry.path, name: entry.name }]
        e.dataTransfer.setData('application/photo-share', JSON.stringify({ files }))
        e.dataTransfer.effectAllowed = 'move'
        e.currentTarget.classList.add('card-dragging')
      }}
      onDragEnd={e => e.currentTarget.classList.remove('card-dragging')}
    >
      {selectMode && <div className="card-checkbox">{isSelected ? '✓' : ''}</div>}
      {!selectMode && <TrashBtn entry={entry} />}
      <img className="card-thumb photo-thumb" src={`/api/thumb?path=${encodeURIComponent(entry.path)}`} alt={entry.name} loading="lazy" />
      {entry.private && <div className="card-private-badge" title="Only Me — hidden from everyone else"><LockIcon size={11} /></div>}
      <div className="card-label">{entry.name}</div>
      {tooltip}
    </button>
  )
}

// ── SettingsModal ─────────────────────────────────────────────────────────────

// ── QR connect modal ──────────────────────────────────────────────────────────
function QRModal({ onClose }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    fetch('/api/server-info').then(r => r.json()).then(d => setUrl(d.url || '')).catch(() => {})
  }, [])
  return ReactDOM.createPortal(
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
        <div className="adm-modal-icon"><QrIcon size={28} /></div>
        <h2 className="adm-modal-title">Connect a device</h2>
        <p className="adm-modal-sub">Scan with your phone's camera to open PhotoShare.</p>
        <div className="qr-frame">
          <img src="/api/qr" alt="QR code" width={240} height={240} />
        </div>
        {url && <p className="qr-url">{url}</p>}
        <div className="adm-btns" style={{ justifyContent: 'center', marginTop: 14 }}>
          <button className="adm-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ── Keyboard shortcuts overlay ──────────────────────────────────────────────────
function ShortcutsModal({ onClose }) {
  const rows = [
    ['?', 'Show / hide this help'],
    ['← / →', 'Previous / next photo (in viewer)'],
    ['Arrows', 'Move focus in the grid (↑/↓ jump a row)'],
    ['Home / End', 'Focus first / last item'],
    ['Enter', 'Open the focused item / folder'],
    ['Space', 'Select / deselect the focused item'],
    ['Backspace', 'Go up one folder'],
    ['Esc', 'Close viewer, clear selection, or unfocus'],
    ['Alt + ← / →', 'Back / forward through folders'],
    ['⌘/Ctrl + Click', 'Add / remove one item from the selection'],
    ['Shift + Click', 'Select a range of items'],
    ['⌘/Ctrl + A', 'Select all photos in this folder'],
    ['Drag on empty space', 'Marquee-select'],
  ]
  return ReactDOM.createPortal(
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal" onClick={e => e.stopPropagation()} style={{ width: 420 }}>
        <h2 className="adm-modal-title">Keyboard shortcuts</h2>
        <div className="shortcuts-list">
          {rows.map(([k, d]) => (
            <div className="shortcut-row" key={k}>
              <kbd className="shortcut-key">{k}</kbd>
              <span className="shortcut-desc">{d}</span>
            </div>
          ))}
        </div>
        <div className="adm-btns" style={{ justifyContent: 'center', marginTop: 14 }}>
          <button className="adm-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ── User management (admin) — lives inside Settings ─────────────────────────────
function UsersManager() {
  const [data, setData] = useState(null) // { users:[{username,role}], guestAccess }
  const [u, setU]       = useState('')
  const [p, setP]       = useState('')
  const [role, setRole] = useState('viewer')
  const [err, setErr]   = useState(null)

  const load = () => fetch('/api/users', { credentials: 'same-origin' })
    .then(r => r.ok ? r.json() : Promise.reject()).then(setData).catch(() => {})
  useEffect(() => { load() }, [])

  const addUser = async () => {
    setErr(null)
    const r = await fetch('/api/users', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: u, password: p, role }),
    })
    if (!r.ok) { setErr(await r.text()); return }
    setU(''); setP(''); setRole('viewer'); load()
  }
  const delUser = async (name) => {
    const r = await fetch(`/api/users?username=${encodeURIComponent(name)}`, { method: 'DELETE', credentials: 'same-origin' })
    if (!r.ok) { setErr(await r.text()); return }
    load()
  }
  const toggleGuest = async (enabled) => {
    await fetch('/api/guest-access', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled }),
    })
    load()
  }

  if (!data) return null
  return (
    <div className="users-manager">
      <div className="settings-label-head" style={{ marginBottom: 6 }}>Users &amp; access</div>
      <div className="users-list">
        {data.users.map(usr => (
          <div className="user-row" key={usr.username}>
            <span className="user-name">
              {usr.role === 'admin' ? <UnlockIcon size={12} /> : <LockIcon size={12} />} {usr.username}
            </span>
            <span className="user-role">{usr.role}</span>
            <button className="user-del" title="Remove user" onClick={() => delUser(usr.username)}><TrashIcon size={13} /></button>
          </div>
        ))}
      </div>
      <div className="user-add">
        <input className="adm-input" placeholder="username" value={u} onChange={e => setU(e.target.value)} autoComplete="off" />
        <input className="adm-input" type="password" placeholder="password" value={p} onChange={e => setP(e.target.value)} autoComplete="new-password" />
        <select className="sort-select" value={role} onChange={e => setRole(e.target.value)}>
          <option value="viewer">Viewer</option>
          <option value="admin">Admin</option>
        </select>
        <button className="adm-btn" type="button" onClick={addUser}><PlusIcon size={13} /> Add</button>
      </div>
      {err && <div className="adm-error">{err}</div>}
      <label className="settings-check" style={{ marginTop: 10 }}>
        <input type="checkbox" checked={!!data.guestAccess} onChange={e => toggleGuest(e.target.checked)} />
        <span className="settings-label-head">Allow guest access (view-only, no password)</span>
      </label>
    </div>
  )
}

// ── Settings building blocks ─────────────────────────────────────────────────

// A settings row: name + description on the left, the control on the right.
function SettingRow({ icon, title, desc, children, stacked }) {
  return (
    <div className={`set-row ${stacked ? 'set-row-stacked' : ''}`}>
      <div className="set-row-text">
        <div className="set-row-title">{icon}{title}</div>
        {desc && <div className="set-row-desc">{desc}</div>}
      </div>
      <div className="set-row-control">{children}</div>
    </div>
  )
}

// iOS-style toggle switch (replaces raw checkboxes).
function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      className={`set-switch ${checked ? 'set-switch-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="set-switch-knob" />
    </button>
  )
}

// Collapsed-by-default group for rarely-touched options.
function AdvancedGroup({ children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="set-advanced">
      <button type="button" className="set-advanced-toggle" onClick={() => setOpen(v => !v)}>
        {open ? <ChevronDown /> : <ChevronRight />} Advanced
      </button>
      {open && <div className="set-advanced-body">{children}</div>}
    </div>
  )
}

// ── LibraryHealth ─────────────────────────────────────────────────────────────
//
// Thumbnail pre-generation already decodes every photo and video in the
// library, so anything it fails on is a file that can't be read. That makes it
// an integrity check that costs nothing extra — worth surfacing on a drive
// holding photos you can't replace, where a silently corrupt file might
// otherwise go unnoticed until you went looking for it.

function LibraryHealth() {
  const [s, setS] = useState(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let alive = true
    const tick = () => fetch('/api/thumbs/status', { credentials: 'same-origin' })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => { if (alive) setS(d) })
      .catch(() => {})
    tick()
    // Poll only while a pass is running, so the panel isn't chatty at rest.
    const iv = setInterval(() => { if (s?.running) tick() }, 3000)
    return () => { alive = false; clearInterval(iv) }
  }, [s?.running])

  if (!s) return null

  const failures = s.failures || []
  const desc = s.running
    ? `Checking every photo and video… ${s.done?.toLocaleString?.() ?? s.done} of ${s.total?.toLocaleString?.() ?? s.total}.`
    : s.errors > 0
      ? `${s.errors.toLocaleString()} file${s.errors === 1 ? '' : 's'} could not be read. These may be corrupt, truncated, or in a format the server can't decode.`
      : s.finished
        ? `All ${s.done?.toLocaleString?.() ?? s.done} files read cleanly.`
        : 'Runs automatically at startup; every readable file gets a thumbnail.'

  return (
    <SettingRow title="Library health" desc={desc} stacked>
      {s.errors > 0 && (
        <div className="health-block">
          <button className="adm-btn" onClick={() => setOpen(v => !v)}>
            {open ? 'Hide' : `Show ${failures.length} file${failures.length === 1 ? '' : 's'}`}
          </button>
          {open && (
            <div className="health-list">
              {failures.map(f => (
                <div key={f.path} className="health-row">
                  <span className="health-path" title={f.path}>{f.path}</span>
                  <span className="health-reason" title={f.reason}>{f.reason}</span>
                </div>
              ))}
              {s.truncated && (
                <div className="health-more">
                  Showing the first {failures.length} of {s.errors.toLocaleString()}.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </SettingRow>
  )
}

function SettingsModal({ adminToken, onClose }) {
  const [cfg, setCfg]       = useState(null)
  const [orig, setOrig]     = useState(null)
  const [busy, setBusy]     = useState(false)
  const [error, setError]   = useState(null)
  const [saved, setSaved]   = useState(false)
  const [showPicker, setShowPicker] = useState(false)
  const [isWindows, setIsWindows]   = useState(false)
  const [autostart, setAutostart]   = useState(false)
  const [updateInfo, setUpdateInfo] = useState(null)
  const [updateBusy, setUpdateBusy] = useState(false)
  const [notifyTest, setNotifyTest] = useState(null) // null | 'sending' | 'ok' | 'fail'
  const [tab, setTab]               = useState('library')
  const [showQR, setShowQR]         = useState(false)

  useEffect(() => {
    fetch('/api/settings', { credentials: 'same-origin' })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => { setCfg(d); setOrig(d) })
      .catch(() => setError('Failed to load settings'))
  }, [])

  useEffect(() => {
    fetch('/api/platform').then(r => r.json()).then(d => {
      setIsWindows(!!d.windows)
      if (d.windows) {
        fetch('/api/autostart').then(r => r.ok ? r.json() : null)
          .then(d => d && setAutostart(!!d.enabled)).catch(() => {})
      }
    }).catch(() => {})
  }, [])

  const toggleAutostart = async (enabled) => {
    setAutostart(enabled)
    await adminFetch('/api/autostart', null, {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ enabled })
    })
  }

  const checkUpdate = async () => {
    setUpdateBusy(true)
    try {
      const r = await fetch('/api/update/check')
      setUpdateInfo(await r.json())
    } catch { setUpdateInfo({ error: 'Update check failed' }) }
    setUpdateBusy(false)
  }

  const runUpdate = async () => {
    if (!window.confirm('Download and install the update now? PhotoShare will close and the installer will open.')) return
    setUpdateBusy(true)
    await adminFetch('/api/update/run', null, { method: 'POST' })
  }

  const save = async () => {
    setBusy(true); setError(null)
    const r = await adminFetch('/api/settings', null, {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify(cfg)
    })
    if (!r.ok) { setError('Save failed — ' + await r.text()); setBusy(false); return }
    setSaved(true)
  }

  const set = (k, v) => setCfg(c => ({...c, [k]: v}))

  // Only offer Save (and the restart warning) when something actually changed.
  const dirty = cfg && orig && JSON.stringify(cfg) !== JSON.stringify(orig)

  if (saved) return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal" onClick={e => e.stopPropagation()}>
        <div className="adm-modal-icon"><CheckIcon size={30} /></div>
        <h2 className="adm-modal-title">Settings Saved</h2>
        <p className="adm-modal-sub">The app is restarting with the new settings.<br/>Reconnect in a few seconds.</p>
      </div>
    </div>
  )

  const NAV = [
    { id: 'library', label: 'Library',       icon: <FolderIcon size={15} /> },
    { id: 'server',  label: 'Server',        icon: <GlobeIcon size={15} /> },
    { id: 'notify',  label: 'Notifications', icon: <BellIcon size={15} /> },
    { id: 'users',   label: 'Users',         icon: <UserIcon size={15} /> },
    { id: 'system',  label: 'System',        icon: <GearIcon size={15} /> },
  ]
  const PAGE_SUB = {
    library: 'Where your photos live and how uploads are filed',
    server:  'How PhotoShare is reachable on your network',
    notify:  'Get notified when something happens',
    users:   'Accounts and access',
    system:  'Updates and app behavior',
  }

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal set-modal" onClick={e => e.stopPropagation()}>
        {cfg && (
          <div className="set-layout">
            {/* ── Left nav ── */}
            <nav className="set-nav">
              <div className="set-nav-title"><GearIcon size={16} /> Settings</div>
              {NAV.map(t => (
                <button
                  key={t.id}
                  className={`set-nav-item ${tab === t.id ? 'set-nav-active' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.icon}{t.label}
                  {t.id === 'users' && cfg.usingDefaultPassword && <span className="settings-tab-dot" title="Default password in use" />}
                </button>
              ))}
              <div className="set-nav-foot">
                <span className="settings-version">v{APP_VERSION}</span>
              </div>
            </nav>

            {/* ── Content ── */}
            <div className="set-page">
              <header className="set-page-head">
                <h2 className="set-page-title">{NAV.find(t => t.id === tab)?.label}</h2>
                <p className="set-page-sub">{PAGE_SUB[tab]}</p>
              </header>

              <div className="set-page-body">
                {/* ── Library ── */}
                {tab === 'library' && (
                  <>
                    <SettingRow title="Photos folder" desc="The folder PhotoShare serves as your library." stacked>
                      <div className="set-inline">
                        <input className="adm-input" value={cfg.photoDir||''} onChange={e => set('photoDir', e.target.value)} placeholder="/photos" />
                        <button className="adm-btn" type="button" onClick={() => setShowPicker(true)}>Browse…</button>
                      </div>
                    </SettingRow>
                    <SettingRow title="Auto-sort uploads" desc="File uploads into Year/Month folders by capture date, as they arrive. Photos with no date go to an Undated folder.">
                      <Toggle checked={!!cfg.autoSortUploads} onChange={v => set('autoSortUploads', v)} />
                    </SettingRow>
                    <AdvancedGroup>
                      <SettingRow title="Upload inbox folder" desc="Folder name (inside the library) where uploads land." stacked>
                        <input className="adm-input" value={cfg.uploadFolder||''} onChange={e => set('uploadFolder', e.target.value)} placeholder="_Uploads" />
                      </SettingRow>
                      <SettingRow title="FFmpeg path" desc="Only set this if video thumbnails don't work — it's auto-detected." stacked>
                        <input className="adm-input" value={cfg.ffmpegPath||''} onChange={e => set('ffmpegPath', e.target.value)} placeholder="auto-detected" />
                      </SettingRow>
                    </AdvancedGroup>
                  </>
                )}

                {/* ── Server ── */}
                {tab === 'server' && (
                  <>
                    <SettingRow title="Connect a phone" desc="Scan this with a phone on the same network to open PhotoShare there." stacked>
                      <button className="adm-btn" onClick={() => setShowQR(true)}><QrIcon size={14} /> Show QR code</button>
                    </SettingRow>
                    {isWindows && (
                      <SettingRow title="Web access on your network" desc="Let phones and other computers open PhotoShare in a browser. When off, only this PC can use it.">
                        <Toggle checked={!cfg.disableWebUI} onChange={v => set('disableWebUI', !v)} />
                      </SettingRow>
                    )}
                    {!isWindows && (
                      <SettingRow title="HTTPS" desc="Serve over HTTPS with a self-signed certificate. Turn off to drop the browser's “Not Secure” warning on a trusted LAN.">
                        <Toggle checked={!cfg.httpOnly} onChange={v => set('httpOnly', !v)} />
                      </SettingRow>
                    )}
                    <SettingRow title="SMB share name" desc="If the library is also a network share, folders can show their smb:// path." stacked>
                      <input className="adm-input" value={cfg.shareName||''} onChange={e => set('shareName', e.target.value)} placeholder="e.g. memories (optional)" />
                    </SettingRow>
                    <AdvancedGroup>
                      <SettingRow title="Server IP" desc="Overrides the auto-detected LAN address used in QR codes and share links." stacked>
                        <input className="adm-input" value={cfg.serverIP||''} onChange={e => set('serverIP', e.target.value)} placeholder="auto-detected" />
                      </SettingRow>
                      <SettingRow title="Port" desc="The port PhotoShare listens on." stacked>
                        <input className="adm-input" value={cfg.port||''} onChange={e => set('port', e.target.value)} placeholder="8080" style={{width:110}} />
                      </SettingRow>
                    </AdvancedGroup>
                  </>
                )}

                {/* ── Notifications ── */}
                {tab === 'notify' && (
                  <>
                    <SettingRow title="Upload notifications" desc="Send a message to an ntfy topic or Discord webhook whenever photos are uploaded. Leave blank to disable." stacked>
                      <input
                        className="adm-input"
                        value={cfg.notifyUrl || ''}
                        onChange={e => set('notifyUrl', e.target.value)}
                        placeholder="https://ntfy.sh/my-photos  ·  Discord webhook URL"
                      />
                    </SettingRow>
                    <div className="set-inline">
                      <button className="adm-btn" type="button" disabled={!cfg.notifyUrl || notifyTest==='sending'}
                        onClick={async () => {
                          setNotifyTest('sending')
                          const r = await adminFetch('/api/admin/notify-test', null, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ url: cfg.notifyUrl }) })
                          setNotifyTest(r.ok ? 'ok' : 'fail')
                        }}>
                        {notifyTest==='sending' ? 'Sending…' : 'Send test'}
                      </button>
                      {notifyTest==='ok'   && <span className="settings-hint" style={{color:'#4ade80'}}>✓ Sent — check your device</span>}
                      {notifyTest==='fail' && <span className="settings-hint" style={{color:'#f87171'}}>Failed — check the URL</span>}
                    </div>
                  </>
                )}

                {/* ── Users ── */}
                {tab === 'users' && (
                  <>
                    {cfg.usingDefaultPassword && (
                      <p className="adm-warn" style={{marginBottom:10}}>
                        ⚠ This admin account is still using a default password — change it below.
                      </p>
                    )}
                    <UsersManager />
                    <SettingRow
                      title="Who can see “Only Me” items"
                      desc="Photos, videos and folders you tag with the lock are always hidden from viewers and guests. This decides whether your other admin accounts can see them."
                      stacked
                    >
                      <select
                        className="adm-input"
                        value={cfg.privateScope === 'admin' ? 'admin' : 'owner'}
                        onChange={e => set('privateScope', e.target.value)}
                      >
                        <option value="owner">Only the account that tagged it (recommended)</option>
                        <option value="admin">Any admin account</option>
                      </select>
                    </SettingRow>
                  </>
                )}

                {/* ── System ── */}
                {tab === 'system' && (
                  <>
                    <LibraryHealth />
                    {isWindows && (
                      <SettingRow title="Start with Windows" desc="Launch PhotoShare automatically when you sign in. Applies immediately.">
                        <Toggle checked={autostart} onChange={toggleAutostart} />
                      </SettingRow>
                    )}
                    <SettingRow title="Updates" desc={updateInfo && !updateInfo.error && !updateInfo.available ? `You're up to date (v${updateInfo.current}).` : 'Check GitHub for a newer release.'}>
                      {!updateInfo && (
                        <button className="adm-btn" type="button" onClick={checkUpdate} disabled={updateBusy}>
                          {updateBusy ? 'Checking…' : 'Check for updates'}
                        </button>
                      )}
                      {updateInfo && updateInfo.error && <span className="adm-error">{updateInfo.error}</span>}
                      {updateInfo && !updateInfo.error && !updateInfo.available && <CheckIcon size={16} />}
                    </SettingRow>
                    {updateInfo && updateInfo.available && (
                      <div className="set-update-banner">
                        <span>v{updateInfo.latest} is available (you have v{updateInfo.current}).</span>
                        {isWindows ? (
                          <button className="adm-btn adm-btn-primary" type="button" onClick={runUpdate} disabled={updateBusy}>
                            {updateBusy ? 'Updating…' : 'Download & install'}
                          </button>
                        ) : (
                          <span>
                            Update with <code>git pull &amp;&amp; docker compose up -d --build</code>
                            {updateInfo.releaseURL && <> · <a href={updateInfo.releaseURL} target="_blank" rel="noopener noreferrer" style={{color:'var(--accent)'}}>release notes</a></>}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="settings-about">
                      <p className="settings-version">PhotoShare v{APP_VERSION}</p>
                      <a className="settings-credit" href="https://github.com/jpinela24" target="_blank" rel="noopener noreferrer">Made by jpinela24 on GitHub</a>
                    </div>
                  </>
                )}
              </div>

              {/* ── Footer ── */}
              <footer className="set-foot">
                {error && <span className="adm-error">{error}</span>}
                {dirty && <span className="set-foot-note">Saving restarts the app</span>}
                <div className="set-foot-btns">
                  <button className="adm-btn" onClick={onClose}>{dirty ? 'Cancel' : 'Close'}</button>
                  {dirty && (
                    <button className="adm-btn adm-btn-primary" onClick={save} disabled={busy}>
                      {busy ? 'Saving…' : <><SaveIcon size={14} /> Save &amp; Restart</>}
                    </button>
                  )}
                </div>
              </footer>
            </div>
          </div>
        )}
      </div>
      {showPicker && (
        <LibraryPathPicker
          onClose={() => setShowPicker(false)}
          onConfirm={p => { set('photoDir', p); setShowPicker(false) }}
        />
      )}
      {showQR && <QRModal onClose={() => setShowQR(false)} />}
    </div>
  )
}

// ── FolderPicker — choose a destination folder ───────────────────────────────


// ── LibraryPathPicker — choose the library root itself (any OS path) ────────

function FsPickerNode({ path, label, onPick, selected }) {
  const [open, setOpen]         = useState(false)
  const [children, setChildren] = useState(null)

  useEffect(() => {
    if (!open) return
    fetch(`/api/fs/browse?path=${encodeURIComponent(path)}`)
      .then(r => r.json())
      .then(data => setChildren((data || []).filter(e => e.isDir)))
      .catch(() => setChildren([]))
  }, [open])

  return (
    <div className="fp-node">
      <div className={`fp-row ${selected === path ? 'fp-active' : ''}`}>
        <button className="fp-toggle" onClick={() => setOpen(v => !v)}>
          {open ? <ChevronDown /> : <ChevronRight />}
        </button>
        <span className="fp-label" onClick={() => onPick(path)}>{label}</span>
        <button className="fp-pick-btn" onClick={() => onPick(path)}>Select</button>
      </div>
      {open && children && (
        <div className="fp-children">
          {children.map(c => (
            <FsPickerNode key={c.path} path={c.path} label={c.name} onPick={onPick} selected={selected} />
          ))}
        </div>
      )}
    </div>
  )
}

// Icon for a quick-access / drive root, Windows-Explorer style.
function rootIcon(r) {
  if (r.kind === 'drive') return <HardDriveIcon size={14} />
  if (r.name === 'Pictures') return <ImageIcon size={14} />
  if (r.name === 'Videos')   return <FilmIcon size={14} />
  if (r.name === 'Home')     return <HomeIcon size={14} />
  return <FolderIcon size={14} />
}

function LibraryPathPicker({ onConfirm, onClose }) {
  const [roots, setRoots] = useState(null)
  const [dest, setDest]   = useState(null)

  useEffect(() => {
    fetch('/api/fs/roots').then(r => r.json()).then(setRoots).catch(() => setRoots([]))
  }, [])

  const quick  = (roots || []).filter(r => r.kind === 'quick')
  const drives = (roots || []).filter(r => r.kind !== 'quick')
  const node = r => (
    <FsPickerNode key={r.path} path={r.path}
      label={<><span className="fp-rooticon">{rootIcon(r)}</span>{r.name}</>}
      onPick={setDest} selected={dest} />
  )

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal fp-modal" onClick={e => e.stopPropagation()}>
        <h2 className="adm-modal-title">Choose Photo Library Folder</h2>
        <div className="fp-tree">
          {roots === null && <p className="adm-modal-sub">Loading…</p>}
          {quick.length > 0 && <div className="fp-section">Quick access</div>}
          {quick.map(node)}
          {drives.length > 0 && <div className="fp-section">{drives[0]?.path === '/' ? 'Locations' : 'This PC'}</div>}
          {drives.map(node)}
        </div>
        {dest !== null && (
          <p className="adm-modal-sub" style={{marginTop:6}}>
            Selected: <strong style={{color:'var(--accent)'}}>{dest}</strong>
          </p>
        )}
        <div className="adm-btns" style={{marginTop:12}}>
          <button className="adm-btn" onClick={onClose}>Cancel</button>
          <button className="adm-btn adm-btn-primary" disabled={dest === null} onClick={() => onConfirm(dest)}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

// FolderPicker — a single-pane folder navigator for copy/move. Click a folder
// to step into it; the breadcrumb walks back up; "New folder here" creates a
// subfolder in the current location. The destination is wherever you've
// navigated to, confirmed with "Move/Copy here".
function FolderPicker({ title, confirmLabel, onConfirm, onClose }) {
  const [cwd, setCwd]         = useState('')     // '' = library root (All Photos)
  const [folders, setFolders] = useState(null)   // null = loading
  const [creating, setCreating] = useState(false)
  const [newName, setNewName]   = useState('')
  const [busy, setBusy]         = useState(false)
  const [err, setErr]           = useState(null)

  useEffect(() => {
    setFolders(null); setErr(null)
    fetch(`/api/browse?path=${encodeURIComponent(cwd)}`)
      .then(r => r.json())
      .then(data => setFolders((data || []).filter(e => e.isDir)))
      .catch(() => setFolders([]))
  }, [cwd])

  const crumbs = cwd ? cwd.split('/') : []

  const createFolder = async () => {
    const name = newName.trim()
    if (!name) { setCreating(false); return }
    setBusy(true); setErr(null)
    const r = await adminFetch(
      `/api/admin/folder/create?path=${encodeURIComponent(cwd)}&name=${encodeURIComponent(name)}`,
      null, { method: 'POST' }
    )
    setBusy(false)
    if (!r.ok) { setErr((await r.text()) || 'Could not create folder'); return }
    setCreating(false); setNewName('')
    setCwd(cwd ? `${cwd}/${name}` : name)   // step into the folder we just made
  }

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal fp-modal" onClick={e => e.stopPropagation()}>
        <h2 className="adm-modal-title">{title}</h2>

        {/* Breadcrumb — click any crumb to jump back up */}
        <div className="fp-crumbs">
          <button className={`fp-crumb ${cwd === '' ? 'fp-crumb-active' : ''}`} onClick={() => setCwd('')}>
            <LibraryIcon size={13} /> All Photos
          </button>
          {crumbs.map((c, i) => {
            const p = crumbs.slice(0, i + 1).join('/')
            return (
              <span key={p} className="fp-crumb-seg">
                <ChevronRight />
                <button className={`fp-crumb ${i === crumbs.length - 1 ? 'fp-crumb-active' : ''}`} onClick={() => setCwd(p)}>{c}</button>
              </span>
            )
          })}
        </div>

        {/* Folder list for the current location */}
        <div className="fp-list">
          {folders === null && <div className="fp-empty">Loading…</div>}
          {folders && folders.length === 0 && !creating && <div className="fp-empty">No subfolders here</div>}
          {folders && folders.map(f => (
            <button key={f.path} className="fp-item" onClick={() => setCwd(f.path)}>
              <FolderIcon size={16} />
              <span className="fp-item-name">{f.name}</span>
              <ChevronRight />
            </button>
          ))}
          {creating && (
            <div className="fp-new-row">
              <FolderIcon size={16} />
              <input
                className="adm-input fp-new-input"
                autoFocus
                placeholder="Folder name"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') createFolder()
                  if (e.key === 'Escape') { setCreating(false); setNewName('') }
                }}
              />
              <button className="fp-new-go" onClick={createFolder} disabled={busy}>{busy ? '…' : 'Create'}</button>
            </div>
          )}
        </div>

        {err && <div className="adm-error" style={{marginTop:6}}>{err}</div>}

        {!creating && (
          <button className="fp-newbtn" onClick={() => setCreating(true)}>
            <PlusIcon size={14} /> New folder here
          </button>
        )}

        <p className="adm-modal-sub fp-dest">
          Destination: <strong>{cwd ? '/' + cwd : 'All Photos (root)'}</strong>
        </p>

        <div className="adm-btns" style={{marginTop:10}}>
          <button className="adm-btn" onClick={onClose}>Cancel</button>
          <button className="adm-btn adm-btn-primary" onClick={() => onConfirm(cwd)}>
            {confirmLabel || 'Move here'}
          </button>
        </div>
      </div>
    </div>
  )
}

const APP_VERSION = '2.35.1'

// ── Service worker ───────────────────────────────────────────────────────────
//
// Registered only so Chrome will treat PhotoShare as installable, which is what
// the Android share target needs — see serviceWorkerHandler in main.go. The
// worker itself does nothing.
//
// navigator.serviceWorker only exists in a secure context, so on a plain-HTTP
// LAN deployment this is simply absent. That is not an error worth reporting:
// the app works identically without it, it just cannot be installed.
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // updateViaCache:'none' stops the browser serving the worker script from
    // its HTTP cache, so a new build is picked up rather than pinned.
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .catch(() => {}) // insecure origin, or the user blocks workers — harmless
  })
}

// ── Theme (client-only preference: 'dark' | 'light' | 'auto') ─────────────────
function prefersDark() {
  try { return window.matchMedia('(prefers-color-scheme: dark)').matches } catch { return true }
}
function resolveTheme(pref) {
  if (pref === 'auto') return prefersDark() ? 'dark' : 'light'
  // Amber is the dark surfaces with a warm accent, so it resolves to its own
  // data-theme value and the stylesheet redefines only the accent tokens.
  if (pref === 'amber') return 'amber'
  return pref === 'light' ? 'light' : 'dark'
}
function applyTheme(pref) {
  try { localStorage.setItem('ps-theme', pref) } catch {}
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = resolveTheme(pref)
}
function currentTheme() {
  try { return localStorage.getItem('ps-theme') || 'dark' } catch { return 'dark' }
}
// Apply saved theme immediately at module load; track OS changes while in auto.
if (typeof document !== 'undefined') {
  applyTheme(currentTheme())
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (currentTheme() === 'auto') applyTheme('auto')
    })
  } catch {}
}

// ── Login page (full-screen gate) ──────────────────────────────────────────────
// ── OnboardingPage — first-run setup: pick a library folder + create admin ──

function OnboardingPage() {
  const [photoDir, setPhotoDir]     = useState('')
  const [username, setUsername]     = useState('admin')
  const [password, setPassword]     = useState('')
  const [showPicker, setShowPicker] = useState(false)
  const [busy, setBusy]             = useState(false)
  const [error, setError]           = useState(null)
  const [done, setDone]             = useState(false)

  const submit = async () => {
    setBusy(true); setError(null)
    try {
      const r = await fetch('/api/onboarding', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ photoDir, username, password })
      })
      if (!r.ok) { setError(await r.text()); setBusy(false); return }
      setDone(true)
    } catch {
      setError('Setup failed'); setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="login-loading">
        <div className="spinner" />
        <p style={{marginTop:12, color:'#a5b4fc'}}>Setting up PhotoShare — reconnecting…</p>
      </div>
    )
  }

  return (
    <div className="adm-overlay" style={{position:'fixed'}}>
      <div className="adm-modal settings-modal" onClick={e => e.stopPropagation()}>
        <div className="adm-modal-icon"><img src="/logo.png" alt="" width={48} height={48} /></div>
        <h2 className="adm-modal-title">Welcome to PhotoShare</h2>
        <p className="adm-modal-sub">Pick your photo library folder and create the admin account.</p>
        <div className="settings-grid">
          <label className="settings-label">
            <span className="settings-label-head"><FolderIcon size={13} /> Photos Folder</span>
            <div style={{display:'flex', gap:8}}>
              <input className="adm-input" value={photoDir} onChange={e => setPhotoDir(e.target.value)} placeholder={'C:\\Photos'} />
              <button className="adm-btn" type="button" onClick={() => setShowPicker(true)}>Browse…</button>
            </div>
          </label>
          <label className="settings-label">
            <span className="settings-label-head">Admin Username</span>
            <input className="adm-input" value={username} onChange={e => setUsername(e.target.value)} />
          </label>
          <label className="settings-label">
            <span className="settings-label-head">Admin Password</span>
            <input className="adm-input" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </label>
        </div>
        {error && <div className="adm-error" style={{marginTop:8}}>{error}</div>}
        <div className="adm-btns" style={{marginTop:12}}>
          <button
            className="adm-btn adm-btn-primary"
            disabled={busy || !photoDir || !username || !password}
            onClick={submit}
          >
            {busy ? 'Setting up…' : 'Finish Setup'}
          </button>
        </div>
      </div>
      {showPicker && (
        <LibraryPathPicker
          onClose={() => setShowPicker(false)}
          onConfirm={p => { setPhotoDir(p); setShowPicker(false) }}
        />
      )}
    </div>
  )
}

function LoginPage({ guestAccess, onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState(null)
  const [busy, setBusy]         = useState(false)

  const doLogin = async (payload) => {
    setBusy(true); setError(null)
    try {
      const r = await fetch('/api/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!r.ok) {
        setError(r.status === 429 ? 'Too many attempts — wait a minute' : 'Wrong username or password')
        setBusy(false)
        return
      }
      await onLogin()
    } catch {
      setError('Could not reach the server')
      setBusy(false)
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={e => { e.preventDefault(); doLogin({ username, password }) }}>
        <div className="login-logo"><img src="/logo.png" alt="" width={64} height={64} /></div>
        <h1 className="login-title">PhotoShare</h1>
        <p className="login-sub">Sign in to continue</p>
        <input className="adm-input" placeholder="Username" autoFocus autoComplete="username"
          value={username} onChange={e => setUsername(e.target.value)} />
        <input className="adm-input" type="password" placeholder="Password" autoComplete="current-password"
          value={password} onChange={e => setPassword(e.target.value)} />
        {error && <div className="adm-error">{error}</div>}
        <button className="adm-btn adm-btn-primary login-submit" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign In'}
        </button>
        {guestAccess && (
          <button className="login-guest" type="button" disabled={busy} onClick={() => doLogin({ guest: true })}>
            Continue as guest
          </button>
        )}
      </form>
    </div>
  )
}

// ── Main App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [path, setPath]               = useState('')
  const [history, setHistory]         = useState([''])
  const [histIdx, setHistIdx]         = useState(0)
  const [entries, setEntries]         = useState([])
  // Bumped to force a re-fetch of the current folder. `setPath(p => p)` can't
  // do this: React bails out when the next state is identical, so the browse
  // effect never re-runs and the grid keeps showing stale contents.
  const [reloadKey, setReloadKey]     = useState(0)
  // Separate from reloadKey: the sidebar's folder counts go stale whenever files
  // move or are deleted, even when the grid was patched in place and needs no
  // re-fetch of its own.
  const [treeVersion, setTreeVersion] = useState(0)
  // A special view (Timeline, On This Day) renders its own items, so the grid's
  // `entries` are empty and the viewer would open on a dead end — no prev/next
  // and an empty strip. A view publishes its ordered media here so the viewer
  // can page through it exactly like a folder.
  const [viewMedia, setViewMedia] = useState(null)
  // Remembered, like tile size: it's a way of looking at the library rather
  // than a property of one folder, so re-applying it on every navigation was
  // just friction. The active chip is always visible in the bar, so a sticky
  // filter can't leave you wondering where your photos went.
  const [typeFilter, setTypeFilter] = useState(() => {   // all | photo | video
    try {
      const v = localStorage.getItem('ps-type-filter')
      return v === 'photo' || v === 'video' ? v : 'all'
    } catch { return 'all' }
  })
  useEffect(() => { try { localStorage.setItem('ps-type-filter', typeFilter) } catch {} }, [typeFilter])
  const [favorites, setFavorites] = useState(() => new Set())
  const [favVersion, setFavVersion] = useState(0) // bumped to refetch the view
  // Paths tagged "Only Me". The server is the real gate — this set only drives
  // the lock badge and the toggle's state.
  const [privatePaths, setPrivatePaths] = useState(() => new Set())
  const [privVersion, setPrivVersion] = useState(0)
  const uploadInputRef = useRef(null)
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)
  const [selected, setSelected]       = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const dragOpenedSidebar = useRef(false) // sidebar auto-opened during a drag
  const [theme, setTheme] = useState(currentTheme())
  const THEME_CYCLE = ['dark', 'light', 'auto', 'amber']
  const toggleTheme = () => {
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length]
    applyTheme(next); setTheme(next)
  }
  const [showQR, setShowQR] = useState(false)
  // The desktop sidebar pushes the content rather than floating over it, so a
  // dialog centred on the viewport lands visibly left of the grid you're
  // looking at. Publish the docked width and let the overlays inset by it.
  useEffect(() => {
    document.documentElement.style.setProperty('--dock-inset', sidebarOpen ? '230px' : '0px')
  }, [sidebarOpen])

  const [userMenu, setUserMenu] = useState(false)
  const userMenuRef = useRef(null)
  // Close on a click anywhere outside, or on Escape — a menu you can only
  // dismiss by hitting the same small target again is a trap.
  useEffect(() => {
    if (!userMenu) return
    const onDown = (e) => { if (!userMenuRef.current?.contains(e.target)) setUserMenu(false) }
    const onKey = (e) => { if (e.key === 'Escape') setUserMenu(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [userMenu])
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [playingPath, setPlayingPath] = useState(null)
  // First-run check: true if no photo library path has been configured yet
  // (a fresh Windows install before onboarding completes). null = loading.
  const [needsSetup, setNeedsSetup] = useState(null)
  useEffect(() => {
    fetch('/api/onboarding-status')
      .then(r => r.json())
      .then(d => setNeedsSetup(!!d.needsSetup))
      .catch(() => setNeedsSetup(false))
  }, [])

  // Auth: me = null (loading) | { authenticated, role, username, guestAccess, isGuest }
  const [me, setMe] = useState(null)
  const loadMe = useCallback(async () => {
    try {
      const r = await fetch('/api/me', { credentials: 'same-origin' })
      const d = await r.json()
      setMe(d)
    } catch { setMe({ authenticated: false, guestAccess: false }) }
  }, [])
  useEffect(() => { if (needsSetup === false) loadMe() }, [needsSetup, loadMe])
  // adminToken is a truthy sentinel when the logged-in user is an admin, so all
  // existing `adminToken ? …` gates and adminFetch(url, adminToken) calls work.
  const adminToken = (me && me.authenticated && me.role === 'admin') ? 'admin' : null
  const [deleteTarget, setDeleteTarget]   = useState(null)
  const [selectMode, setSelectMode]       = useState(false)
  const [selItems, setSelItems]           = useState(new Set())
  const [sortBy, setSortBy]               = useState('name')   // name | date | size | type
  const [sortDir, setSortDir]             = useState('asc')
  const [gridSize, setGridSize]           = useState(() => {   // small | medium | large — remembered
    try { return localStorage.getItem('ps-grid-size') || 'small' } catch { return 'small' }
  })
  useEffect(() => { try { localStorage.setItem('ps-grid-size', gridSize) } catch {} }, [gridSize])

  // ── Search (results render in the main grid, in place of the folder listing) ──
  const [searchOpen, setSearchOpen]       = useState(false)
  const [query, setQuery]                 = useState('')
  const [results, setResults]             = useState(null)
  const [searching, setSearching]         = useState(false)
  const [searchType, setSearchType]       = useState('')   // '' | 'image' | 'video'
  const [searchFrom, setSearchFrom]       = useState('')
  const [searchTo, setSearchTo]           = useState('')
  const [showFilters, setShowFilters]     = useState(false)
  const [ai, setAi]                       = useState(null) // /api/ai/status, null until known
  const [smart, setSmart]                 = useState(false)
  const searchInputRef                    = useRef(null)

  // Duplicate check limited to the folder you're currently browsing.
  const [folderDupes, setFolderDupes]         = useState(false)
  const [folderDupesDeep, setFolderDupesDeep] = useState(false)

  const [pickerAction, setPickerAction]           = useState(null)
  const [dropZone, setDropZone]                   = useState(false)
  const [uploading, setUploading]                 = useState(false)
  const [uploadStatus, setUploadStatus]           = useState(null)
  const [uploadDest, setUploadDest]               = useState(null)
  const [uploadPendingFiles, setUploadPendingFiles] = useState(null)
  const [showRename, setShowRename]               = useState(false)
  const [showStats, setShowStats]                 = useState(false)
  const [showSettings, setShowSettings]           = useState(false)
  const [pregenStatus, setPregenStatus]           = useState(null)

  // Poll thumbnail pre-generation progress
  useEffect(() => {
    const poll = () => {
      fetch('/api/thumbs/status').then(r => r.json())
        .then(s => { setPregenStatus(s); if (!s.running) clearInterval(iv) })
        .catch(() => {})
    }
    poll()
    const iv = setInterval(poll, 3000)
    return () => clearInterval(iv)
  }, [])
  const [uploadFolderName, setUploadFolderName]   = useState('_Uploads')
  const mainScrollRef = useRef(null)
  const [gridFocus, setGridFocus]                 = useState(null) // index into sortedEntries

  // Keep the keyboard-focused card scrolled into view as arrows move it.
  useEffect(() => {
    if (gridFocus == null) return
    document.querySelector('.card-grid-focus')?.scrollIntoView({ block: 'nearest' })
  }, [gridFocus])

  useEffect(() => {
    fetch('/api/server-info').then(r => r.json())
      .then(d => { if (d.uploadFolder) setUploadFolderName(d.uploadFolder) })
      .catch(() => {})
  }, [])
  const [batchStatus, setBatchStatus]     = useState(null) // success/error message

  const orderedSelRef = useRef([])  // selectable paths in display order (for range select)
  const lastSelRef    = useRef(null) // last single-toggled path (range anchor)
  // toggleSelect(path, opts) — opts.shift extends a range from the last anchor;
  // opts (or a bare `true`) otherwise toggles the single item. Any selection
  // action turns select mode on so the batch toolbar appears (Cmd/Ctrl-click and
  // Shift-click work without first entering select mode).
  const toggleSelect = (path, opts = {}) => {
    const shift = opts === true || !!opts.shift
    // Capture the range anchor now — the setSelItems updater below is deferred,
    // and we overwrite lastSelRef synchronously right after, so reading it
    // inside the updater would see the just-clicked item instead of the anchor.
    const anchor = lastSelRef.current
    setSelItems(prev => {
      const next = new Set(prev)
      if (shift && anchor) {
        const order = orderedSelRef.current
        const a = order.indexOf(anchor)
        const b = order.indexOf(path)
        if (a !== -1 && b !== -1) {
          const [lo, hi] = a < b ? [a, b] : [b, a]
          for (let i = lo; i <= hi; i++) next.add(order[i])
          return next
        }
      }
      next.has(path) ? next.delete(path) : next.add(path)
      return next
    })
    lastSelRef.current = path
    setSelectMode(true)
  }
  const clearSelect = () => { setSelItems(new Set()); setSelectMode(false); lastSelRef.current = null }
  // Select what is actually on screen, not the whole folder. gridItems is the
  // filtered, searched, sorted list the grid renders; `entries` and
  // `sortedEntries` both ignore the type chips, so selecting from them would
  // quietly pick up items the user can't see — and then act on them.
  const selectAll   = () => setSelItems(new Set(gridItems.map(e => e.path)))

  // ── Phone selection: long-press to start, then share or download ──
  // Phones have no select button (the bar there is navigation only), so
  // holding a photo or video is how selection starts, the way phone galleries
  // work. After that, taps add and remove, the same as select mode on desktop.
  const pressRef = useRef(null) // { timer, x, y, fired }
  const onGridTouchStart = (e) => {
    if (e.touches.length !== 1) return
    const card = e.target.closest('[data-sel-path]')
    if (!card) return
    const path = card.dataset.selPath
    const t = e.touches[0]
    clearTimeout(pressRef.current?.timer)
    const press = { x: t.clientX, y: t.clientY, fired: false }
    press.timer = setTimeout(() => {
      press.fired = true
      navigator.vibrate?.(15)
      // Add, never toggle: holding an already-picked item shouldn't drop it.
      setSelItems(prev => (prev.has(path) ? prev : new Set(prev).add(path)))
      lastSelRef.current = path
      setSelectMode(true)
    }, 450)
    pressRef.current = press
  }
  const onGridTouchMove = (e) => {
    const p = pressRef.current
    if (!p || p.fired) return
    const t = e.touches[0]
    // A finger that moves is scrolling, not holding.
    if (Math.abs(t.clientX - p.x) > 10 || Math.abs(t.clientY - p.y) > 10) {
      clearTimeout(p.timer); pressRef.current = null
    }
  }
  const onGridTouchEnd = (e) => {
    const p = pressRef.current
    if (!p) return
    clearTimeout(p.timer)
    // Stop the tap that ends a long-press from also toggling or opening the item.
    if (p.fired) e.preventDefault()
    pressRef.current = p.fired ? p : null
  }
  const onGridClickCapture = (e) => {
    // Backstop for browsers that still send the click after touchend.
    if (pressRef.current?.fired) { e.stopPropagation(); e.preventDefault(); pressRef.current = null }
  }

  // Folders can be picked too, but only files can be shared or downloaded.
  // A function, not a value: gridItems is declared further down the component.
  const getSelFiles = () => gridItems.filter(e => !e.isDir && selItems.has(e.path))
  const fileURL  = (f) => `/api/${f.isVideo ? 'video' : 'photo'}?path=${encodeURIComponent(f.path)}`
  const flash = (msg, ms = 3500) => { setBatchStatus(msg); setTimeout(() => setBatchStatus(null), ms) }

  // Downloads one at a time with a short gap. Mobile browsers drop a burst of
  // simultaneous downloads; spaced out, they ask once and then take them all.
  const downloadSelected = async () => {
    const files = getSelFiles()
    if (!files.length) return
    clearSelect()
    flash(`Downloading ${files.length} file${files.length === 1 ? '' : 's'}…`)
    for (const f of files) {
      const a = document.createElement('a')
      a.href = fileURL(f); a.download = f.name
      document.body.appendChild(a); a.click(); a.remove()
      await new Promise(r => setTimeout(r, 400))
    }
  }

  // Native share sheet. Browsers only offer it on HTTPS pages, so the button
  // is shown only where it can work. Files are fetched first; if that took
  // long enough for the browser to stop counting the tap as the user's, the
  // share is refused, and the button turns into "Tap to share" with the files
  // already in hand, so the second tap shares instantly.
  const canShareFiles = typeof navigator !== 'undefined' && !!navigator.canShare && window.isSecureContext
  const [shareState, setShareState] = useState(null) // null | 'preparing' | File[] (ready)
  useEffect(() => { setShareState(null) }, [selItems])
  const SHARE_LIMIT = 300 * 1024 * 1024
  const shareSelected = async () => {
    let files = Array.isArray(shareState) ? shareState : null
    if (!files) {
      const picked = getSelFiles()
      if (!picked.length) return
      if (picked.reduce((n, f) => n + (f.size || 0), 0) > SHARE_LIMIT) {
        flash('⚠ That’s too much to share at once (over 300 MB) — use Download instead', 5000)
        return
      }
      setShareState('preparing')
      try {
        files = await Promise.all(picked.map(async f => {
          const r = await fetch(fileURL(f))
          if (!r.ok) throw new Error(`Couldn’t load ${f.name}`)
          const b = await r.blob()
          // HEIC is served as JPEG, so name the file for what it now is.
          const name = /\.(heic|heif)$/i.test(f.name) && b.type === 'image/jpeg' ? f.name.replace(/\.[^.]+$/, '.jpg') : f.name
          return new File([b], name, { type: b.type })
        }))
      } catch (err) {
        setShareState(null); flash('⚠ ' + (err.message || 'Couldn’t prepare files to share')); return
      }
      if (!navigator.canShare({ files })) {
        setShareState(null); flash('⚠ This browser can’t share these files — use Download instead', 5000); return
      }
    }
    try {
      await navigator.share({ files })
      clearSelect()
    } catch (err) {
      if (err.name === 'NotAllowedError') setShareState(files) // tap expired while loading
      else setShareState(null)                                  // AbortError = user closed the sheet
    }
  }

  // ── Marquee (drag-rectangle) select ──
  const [marquee, setMarquee] = useState(null) // {x0,y0,x1,y1} in client coords
  const marqueeRef = useRef(null)
  useEffect(() => { marqueeRef.current = marquee }, [marquee])
  const onGridMouseDown = (e) => {
    if (!selectMode || e.button !== 0) return
    // Only in the normal photo grid — never over Map/Memories/Trash/Duplicates.
    if (isSpecialPath(path)) return
    if (e.target.closest('.card, button, a, input, select, label, .sel-bar')) return // empty space only
    setMarquee({ x0: e.clientX, y0: e.clientY, x1: e.clientX, y1: e.clientY })
  }
  useEffect(() => {
    if (!marquee) return
    const onMove = (e) => setMarquee(m => m && { ...m, x1: e.clientX, y1: e.clientY })
    const onUp = () => {
      const m = marqueeRef.current
      if (m) {
        const left = Math.min(m.x0, m.x1), right = Math.max(m.x0, m.x1)
        const top = Math.min(m.y0, m.y1), bottom = Math.max(m.y0, m.y1)
        if (right - left > 4 || bottom - top > 4) { // ignore tiny drags
          const add = []
          document.querySelectorAll('[data-sel-path]').forEach(el => {
            const r = el.getBoundingClientRect()
            if (r.left < right && r.right > left && r.top < bottom && r.bottom > top) {
              add.push(el.getAttribute('data-sel-path'))
            }
          })
          if (add.length) setSelItems(prev => { const n = new Set(prev); add.forEach(p => n.add(p)); return n })
        }
      }
      setMarquee(null)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [marquee !== null])

  useEffect(() => {
    if (!me?.authenticated) return // wait until logged in (re-runs when auth flips)
    setLoading(true)
    setError(null)
    setSelected(null)
    setViewMedia(null)
    setPlayingPath(null)
    setSelItems(new Set())
    setSelectMode(false)
    setGridFocus(null)
    if (isSpecialPath(path)) { setLoading(false); return }
    fetch(`/api/browse?path=${encodeURIComponent(path)}`)
      .then(r => { if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json() })
      .then(data => { setEntries(data || []); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [path, me?.authenticated, reloadKey])

  useEffect(() => {
    if (!me?.authenticated) return
    fetch('/api/favorites', { credentials: 'same-origin' })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => setFavorites(new Set((d.items || []).map(i => i.path))))
      .catch(() => {})
  }, [me?.authenticated, favVersion])

  // Optimistic: the star flips immediately and reverts if the server refuses,
  // because waiting on a round-trip to acknowledge a star feels broken.
  const toggleFavorite = useCallback(async (path) => {
    const next = !favorites.has(path)
    setFavorites(prev => { const n = new Set(prev); next ? n.add(path) : n.delete(path); return n })
    try {
      const r = await fetch('/api/favorites', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, favorite: next }),
      })
      if (!r.ok) throw new Error()
      setFavVersion(v => v + 1) // keep the Favorites view in step
    } catch {
      setFavorites(prev => { const n = new Set(prev); next ? n.delete(path) : n.add(path); return n })
    }
  }, [favorites])

  // Only admins can tag, so only admins need the list.
  useEffect(() => {
    if (!adminToken) { setPrivatePaths(new Set()); return }
    fetch('/api/private', { credentials: 'same-origin' })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => setPrivatePaths(new Set((d.items || []).map(i => i.path))))
      .catch(() => {})
  }, [adminToken, privVersion])

  const bumpTree = useCallback(() => setTreeVersion(v => v + 1), [])
  const reload = useCallback(() => { setReloadKey(k => k + 1); bumpTree() }, [bumpTree])

  // Not optimistic, unlike the star: this one decides who can see a photo, so
  // the badge should only change once the server has actually saved it.
  const togglePrivate = useCallback(async (p) => {
    const next = !privatePaths.has(p)
    try {
      const r = await fetch('/api/private', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: p, private: next }),
      })
      if (!r.ok) throw new Error(await r.text())
      setPrivatePaths(prev => { const n = new Set(prev); next ? n.add(p) : n.delete(p); return n })
      setPrivVersion(v => v + 1)
      // Tagged items leave ordinary listings entirely, so the folder (and the
      // lightbox showing it) has to be refreshed — otherwise the grid would
      // keep displaying something that is no longer part of it.
      if (next && selected?.path === p) setSelected(null)
      reload()
      setBatchStatus(next
        ? '🔒 Moved to Private — hidden from everyone, including this grid'
        : 'Unlocked — back in its folder and visible to everyone')
      setTimeout(() => setBatchStatus(null), 3500)
    } catch (e) {
      setBatchStatus('⚠ ' + (String(e.message || e).trim() || 'Could not change privacy'))
      setTimeout(() => setBatchStatus(null), 4000)
    }
  }, [privatePaths, reload, selected])

  // The index is mirrored in a ref because navigate() both reads it (to trim
  // the forward entries) and writes it. Reading it from state meant relying on
  // a re-render having landed in between, which is fragile for something the
  // Back button's correctness depends on.
  const histIdxRef = useRef(0)

  const histRef = useRef([''])

  const navigate = useCallback((newPath) => {
    setPath(newPath)
    const at = histIdxRef.current
    // Don't stack an entry for where you already are — Back would then need two
    // presses to appear to do anything.
    if (histRef.current[at] === newPath) return
    // Navigating after going back discards the forward entries, as a browser does.
    const next = [...histRef.current.slice(0, at + 1), newPath]
    histRef.current = next
    histIdxRef.current = next.length - 1
    setHistory(next)
    setHistIdx(histIdxRef.current)
  }, [])

  const goBack = () => {
    const at = histIdxRef.current
    if (at <= 0) return
    histIdxRef.current = at - 1
    setHistIdx(at - 1)
    setPath(histRef.current[at - 1])
  }

  const goForward = () => {
    const at = histIdxRef.current
    if (at >= histRef.current.length - 1) return
    histIdxRef.current = at + 1
    setHistIdx(at + 1)
    setPath(histRef.current[at + 1])
  }

  const canBack    = histIdx > 0
  const canForward = histIdx < history.length - 1

  // ── Batch actions (admin only; the buttons are hidden for non-admins) ──
  const executeBatch = async (action, destFolder) => {
    const paths = [...selItems]
    const url = `/api/admin/batch/${action}`
    const r = await adminFetch(url, null, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paths, destFolder: destFolder ?? '' })
    })
    const data = await r.json()
    const errCount = data.errors?.length || 0
    // Reflect the result in the grid right away instead of waiting for the user
    // to refresh. Delete and move both take files out of the current folder;
    // copy only changes it when the destination *is* the current folder.
    if (action === 'delete') {
      setEntries(prev => prev.filter(e => !selItems.has(e.path)))
    } else if (action === 'move') {
      // Trust the server's list of what actually left — a file that errored, or
      // that was already in the destination, must stay on screen. Older servers
      // don't send `moved`; fall back to a re-fetch rather than guessing.
      if (Array.isArray(data.moved)) {
        const gone = new Set(data.moved)
        setEntries(prev => prev.filter(e => !gone.has(e.path)))
      } else {
        reload()
      }
    } else if (action === 'copy' && (destFolder ?? '') === path) {
      reload()
    }
    bumpTree() // folder counts in the sidebar changed
    clearSelect()
    setBatchStatus(errCount === 0
      ? `✓ ${paths.length} item${paths.length !== 1 ? 's' : ''} ${action === 'delete' ? 'moved to trash' : action === 'copy' ? 'copied' : 'moved'}`
      : `Done with ${errCount} error${errCount !== 1 ? 's' : ''}`)
    setTimeout(() => setBatchStatus(null), 3000)
  }

  const batchAction = (action, destFolder) => {
    if (adminToken) executeBatch(action, destFolder)
  }

  const uploadFiles = async (files) => {
    if (!files.length) return
    setUploading(true)
    setUploadStatus(`Uploading ${files.length} file${files.length !== 1 ? 's' : ''}…`)
    const form = new FormData()
    Array.from(files).forEach(f => form.append('files', f))
    // Always upload to the inbox folder — no auth required
    const r = await fetch('/api/inbox-upload', { method: 'POST', body: form })
    const d = await r.json()
    setUploading(false)
    // The server files uploads into dated folders before it answers, and tells
    // us where they landed — so the toast can name the destination instead of
    // leaving you to guess which folder to go looking in.
    const folders = d.folders || []
    const dups = d.duplicates || 0
    const added = Math.max(0, d.uploaded - dups)
    const dest = folders.length === 1 ? folders[0].path : null
    const parts = []
    if (added > 0) {
      let msg = `✓ ${added} file${added !== 1 ? 's' : ''} uploaded`
      if (dest) msg += ` → ${dest}`
      else if (folders.length > 1) msg += ` → ${folders[0].path} and ${folders.length - 1} other folder${folders.length - 1 !== 1 ? 's' : ''}`
      parts.push(msg)
    }
    if (dups > 0) parts.push(`${dups} already in your library`)
    if (d.skipped?.length) parts.push(`${d.skipped.length} skipped (not a photo/video)`)
    setUploadStatus(parts.length ? parts.join(' · ') : 'Nothing was uploaded')
    setUploadDest(dest)
    setTimeout(() => { setUploadStatus(null); setUploadDest(null) }, 8000)
    bumpTree() // folder counts changed, in the sidebar and the tree
    // Always reload the grid. Filing creates dated folders, so even a view
    // that isn't the destination can have changed under you — uploading from
    // the library root makes a new Year folder appear right where you're
    // looking. One listing request is cheap; a stale grid is what made this
    // feel like the upload had gone nowhere.
    reload()
  }

  // Android's share sheet posts straight to /share-target, which saves the
  // files server-side and redirects back here with the result in the query
  // string. Report it, then strip the params so a refresh doesn't re-announce
  // an upload that already happened.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (!q.has('shared')) return
    const shared = q.get('shared')
    const skipped = Number(q.get('skipped') || 0)
    if (shared === 'signin') {
      setUploadStatus('Sign in first, then share again — nothing was saved.')
    } else if (shared === 'error') {
      setUploadStatus("That share couldn't be read — nothing was saved.")
    } else {
      const n = Number(shared || 0)
      const skip = skipped ? ` · ${skipped} skipped (not a photo/video)` : ''
      setUploadStatus(n > 0
        ? `✓ ${n} file${n !== 1 ? 's' : ''} added to your library${skip}`
        : `Nothing was saved${skip}`)
      if (n > 0) { bumpTree(); if (path === uploadFolderName) reload() }
    }
    setTimeout(() => setUploadStatus(null), 6000)
    window.history.replaceState({}, '', window.location.pathname)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleUploadDrop = (files) => {
    setDropZone(false)
    uploadFiles(files)
  }

  // AI status — poll while indexing so the progress readout stays live. When AI
  // isn't configured/healthy the Smart toggle simply never appears.
  useEffect(() => {
    let stop = false
    const tick = () => {
      fetch('/api/ai/status').then(r => r.json())
        .then(s => { if (!stop) setAi(s) }).catch(() => {})
    }
    tick()
    const id = setInterval(tick, 5000)
    return () => { stop = true; clearInterval(id) }
  }, [])
  const aiReady = ai?.enabled && ai?.healthy
  useEffect(() => { if (!aiReady && smart) setSmart(false) }, [aiReady, smart])

  // Debounced search. Smart (semantic) mode matches by meaning and has no
  // filename/type/date filters, so those apply to normal search only.
  useEffect(() => {
    const useSmart = smart && aiReady
    const hasFilters = searchType || searchFrom || searchTo
    if (!query.trim() && !(hasFilters && !useSmart)) { setResults(null); setSearching(false); return }
    setSearching(true)
    const t = setTimeout(() => {
      let url
      if (useSmart) {
        url = `/api/search/semantic?q=${encodeURIComponent(query.trim())}`
      } else {
        const params = new URLSearchParams()
        if (query.trim()) params.set('q', query.trim())
        if (searchType)   params.set('type', searchType)
        if (searchFrom)   params.set('from', searchFrom)
        if (searchTo)     params.set('to', searchTo)
        url = `/api/search?${params}`
      }
      fetch(url).then(r => r.json())
        .then(data => { setResults(Array.isArray(data) ? data : []); setSearching(false) })
        .catch(() => setSearching(false))
    }, 300)
    return () => clearTimeout(t)
  }, [query, searchType, searchFrom, searchTo, smart, aiReady])

  const clearSearch = () => {
    setQuery(''); setSearchType(''); setSearchFrom(''); setSearchTo('')
    setResults(null); setShowFilters(false)
  }
  const closeSearch = () => { clearSearch(); setSearchOpen(false) }
  // Opening a folder from search results leaves search and lands in that folder.
  // Opening a folder from the grid (or from search results) is navigation like
  // any other and must be recorded — going through setPath directly is what
  // made Back skip every folder opened this way and jump to the last entry the
  // sidebar happened to record.
  const openFolder = (p) => { closeSearch(); navigate(p) }

  const handleFileMoved = useCallback((filePath) => {
    setEntries(prev => prev.filter(e => e.path !== filePath))
    setSelItems(prev => { const n = new Set(prev); n.delete(filePath); return n })
    bumpTree()
  }, [bumpTree])

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {})
    setMe({ authenticated: false, guestAccess: me?.guestAccess })
  }

  const handleDeleteRequest = (entry) => setDeleteTarget(entry)

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    await fetch(`/api/admin/delete?path=${encodeURIComponent(deleteTarget.path)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    })
    setDeleteTarget(null)
    // Refresh current folder
    setEntries(prev => prev.filter(e => e.path !== deleteTarget.path))
  }


  const sortedEntries = [...entries].sort((a, b) => {
    if (a.isDir !== b.isDir) return a.isDir ? -1 : 1
    const dir = sortDir === 'asc' ? 1 : -1
    switch (sortBy) {
      case 'date': return (a.mod - b.mod) * dir
      case 'size': return (a.size - b.size) * dir
      case 'type': return ((a.isVideo ? 1 : 0) - (b.isVideo ? 1 : 0)) * dir
      default:     return a.name.localeCompare(b.name) * dir
    }
  })

  // When a search is running, its results take over the grid. They arrive in a
  // meaningful order already (relevance for smart search), and carry no
  // size/date, so they are shown as-is rather than run through the sorter.
  const searchActive = searchOpen && !!(query.trim() || searchType || searchFrom || searchTo)
  const typeMatches  = (e) => typeFilter === 'all' || e.isDir || (typeFilter === 'video' ? e.isVideo : !e.isVideo)
  const gridItems    = searchActive ? (results || []) : sortedEntries.filter(typeMatches)
  const selFileCount = selectMode ? getSelFiles().length : 0

  // Header/chip inputs, derived from the unfiltered listing so the counts and
  // the chips themselves don't change as you filter.
  const hasPhotos = entries.some(e => !e.isDir && !e.isVideo)
  const hasVideos = entries.some(e => e.isVideo)
  const pageSummary = (() => {
    const folders = entries.filter(e => e.isDir).length
    const photos  = entries.filter(e => !e.isDir && !e.isVideo).length
    const videos  = entries.filter(e => e.isVideo).length
    const parts = []
    if (folders) parts.push(`${folders.toLocaleString()} folder${folders === 1 ? '' : 's'}`)
    if (photos)  parts.push(`${photos.toLocaleString()} photo${photos === 1 ? '' : 's'}`)
    if (videos)  parts.push(`${videos.toLocaleString()} video${videos === 1 ? '' : 's'}`)
    return parts.join(' · ') || 'Empty'
  })()
  const crumbTrail = (() => {
    const trail = [{ label: 'Library', path: '' }]
    if (!path) return [...trail, { label: 'All Photos', path: '' }]
    let acc = ''
    for (const seg of path.split('/')) {
      acc = acc ? `${acc}/${seg}` : seg
      trail.push({ label: seg, path: acc })
    }
    return trail
  })()

  // Keep the selectable paths (display order) current for shift-range selection.
  orderedSelRef.current = gridItems.map(e => e.path)

  // Changing the filter must also drop anything it just hid. Selecting every
  // photo and then switching to Videos would otherwise leave those photos
  // selected but invisible — and a batch action would still act on them.
  useEffect(() => {
    setSelItems(prev => {
      if (prev.size === 0) return prev
      const visible = new Set(gridItems.map(e => e.path))
      const next = new Set([...prev].filter(p => visible.has(p)))
      return next.size === prev.size ? prev : next
    })
  }, [typeFilter]) // eslint-disable-line react-hooks/exhaustive-deps

  const media = (isSpecialPath(path) && viewMedia) ? viewMedia : gridItems.filter(e => !e.isDir)

  // Folders can be selected now, and not every batch action can take one.
  const selHasFolder = gridItems.some(e => e.isDir && selItems.has(e.path))
  const photoIndex = selected ? media.findIndex(e => e.path === selected.path) : -1

  const closeModal  = () => setSelected(null)
  const showPrev    = () => photoIndex > 0 && setSelected(media[photoIndex - 1])
  const showNext    = () => photoIndex < media.length - 1 && setSelected(media[photoIndex + 1])

  const handleKey = (e) => {
    const tag = document.activeElement?.tagName
    const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

    // Keyboard-shortcuts overlay (? toggles, Esc closes)
    if (!inInput && (e.key === '?' || (e.shiftKey && e.key === '/'))) { e.preventDefault(); setShowShortcuts(v => !v); return }
    if (showShortcuts && e.key === 'Escape') { setShowShortcuts(false); return }

    // Modal navigation
    if (selected) {
      if (e.key === 'Escape')                    { closeModal(); return }
      if (e.key === 'ArrowLeft'  && !e.altKey)   { showPrev(); return }
      if (e.key === 'ArrowRight' && !e.altKey)   { showNext(); return }
    }
    // Folder history
    if (e.altKey && e.key === 'ArrowLeft')  { e.preventDefault(); goBack(); return }
    if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); goForward(); return }

    // Select-all (Cmd/Ctrl+A) when browsing the grid
    if (!selected && !inInput && (e.metaKey || e.ctrlKey) && (e.key === 'a' || e.key === 'A')) {
      const media = gridItems.filter(x => !x.isDir) // media only: see the note on selectAll
      if (media.length) { e.preventDefault(); setSelItems(new Set(media.map(x => x.path))); setSelectMode(true) }
      return
    }

    // Leave / go up / clear — works even in an empty folder (no entries needed)
    if (!selected && !inInput && !e.altKey && !e.metaKey && !e.ctrlKey) {
      if (e.key === 'Backspace' && path) {
        e.preventDefault()
        navigate(path.split('/').slice(0, -1).join('/'))
        setGridFocus(null)
        return
      }
      if (e.key === 'Escape') {
        if (selItems.size) clearSelect()
        else setGridFocus(null)
        return
      }
    }

    // Grid keyboard navigation (only when no modal, no input focused)
    if (!selected && !inInput && !e.altKey && !e.metaKey && !e.ctrlKey && sortedEntries.length > 0) {
      const cur = gridFocus ?? -1
      const total = sortedEntries.length
      const cols = gridColumns()
      const move = (to) => { e.preventDefault(); setGridFocus(Math.max(0, Math.min(to, total - 1))) }
      if (e.key === 'ArrowRight')     { move(cur < 0 ? 0 : cur + 1) }
      else if (e.key === 'ArrowLeft') { move(cur < 0 ? 0 : cur - 1) }
      else if (e.key === 'ArrowDown') { move(cur < 0 ? 0 : cur + cols) }
      else if (e.key === 'ArrowUp')   { move(cur < 0 ? 0 : cur - cols) }
      else if (e.key === 'Home')      { move(0) }
      else if (e.key === 'End')       { move(total - 1) }
      else if (e.key === 'Enter' && gridFocus !== null) {
        e.preventDefault()
        const entry = sortedEntries[gridFocus]
        if (entry.isDir) { navigate(entry.path); setGridFocus(null) }
        else setSelected(entry)
      } else if (e.key === ' ' && gridFocus !== null) {
        // Space toggles selection of the focused item (photos/videos only)
        const entry = sortedEntries[gridFocus]
        if (!entry.isDir) { e.preventDefault(); toggleSelect(entry.path, {}) }
      }
    }
  }

  // Number of grid columns in the current layout — measured from the DOM so the
  // Up/Down arrows jump a whole row regardless of density/viewport.
  const gridColumns = () => {
    const grid = document.querySelector('.grid')
    const kids = grid?.children
    if (!kids || kids.length < 2) return 1
    const top0 = kids[0].offsetTop
    let c = 1
    for (let i = 1; i < kids.length; i++) {
      if (kids[i].offsetTop === top0) c++
      else break
    }
    return Math.max(1, c)
  }


  // ── Setup/auth gate: nothing renders until the library is configured and
  // the user is logged in ──
  if (needsSetup === null || (needsSetup === false && me === null)) {
    return <div className="login-loading"><div className="spinner" /></div>
  }
  if (needsSetup) {
    return <OnboardingPage />
  }
  if (!me.authenticated) {
    return <LoginPage guestAccess={me.guestAccess} onLogin={loadMe} />
  }

  return (
    <AdminCtx.Provider value={{ token: adminToken, onDeleteRequest: handleDeleteRequest }}>
    <SelectCtx.Provider value={{ selectMode, selected: selItems, toggleSelect }}>
    <div
      className="app-shell"
      onKeyDown={handleKey}
      tabIndex={-1}
      onDragStart={e => {
        // Reveal the sidebar (folder tree) when an internal item drag begins,
        // so it can be used as a drop target.
        if (e.dataTransfer.types.includes('application/photo-share') && !sidebarOpen) {
          setSidebarOpen(true)
          dragOpenedSidebar.current = true
        }
      }}
      onDragEnd={() => {
        // Re-hide only if the drag is what opened it.
        if (dragOpenedSidebar.current) {
          setSidebarOpen(false)
          dragOpenedSidebar.current = false
        }
      }}
    >

      {/* ── Top bar ── */}
      <header className="topbar">
        <button className="menu-btn" onClick={() => setSidebarOpen(v => !v)} title="Toggle sidebar">
          <MenuIcon />
        </button>
        <button
          className="logo"
          onClick={() => { closeSearch(); navigate('') }}
          title="Go to All Photos"
        ><img className="logo-mark" src="/logo.png" alt="" aria-hidden="true" />PhotoShare</button>
        <div className="nav-btns">
          <button className="nav-arrow" onClick={goBack}    disabled={!canBack}    title="Back (Alt+Left)">‹</button>
          <button className="nav-arrow" onClick={goForward} disabled={!canForward} title="Forward (Alt+Right)">›</button>
        </div>

        <button className="theme-btn" onClick={toggleTheme}
          title={`Theme: ${theme} (click to change)`}>
          {theme === 'dark' ? <MoonIcon size={16} /> : theme === 'light' ? <SunIcon size={16} /> : theme === 'amber' ? <SparkleIcon size={16} /> : <MonitorIcon size={16} />}
        </button>

        <button className="theme-btn tile-btn"
          onClick={() => setGridSize(s => s === 'small' ? 'medium' : s === 'medium' ? 'large' : 'small')}
          title={`Tile size: ${gridSize} (click to change)`}>
          {gridSize === 'small' ? <GridSmallIcon size={15} /> : gridSize === 'medium' ? <GridMediumIcon size={15} /> : <SquareIcon size={15} />}
        </button>

        {/* Search — persistent, and the widest thing in the bar. It replaced the
            address bar: location is now carried by the page header's
            breadcrumb, which is clickable in the same way and doesn't have to
            compete for space with the toolbar. */}
        <div className="topbar-search">
          <span className="topbar-search-icon"><SearchIcon size={15} /></span>
          <input
            ref={searchInputRef}
            className="topbar-search-input"
            type="text"
            placeholder={smart ? 'Search by what’s in your photos…' : 'Search your photos and videos…'}
            value={query}
            onChange={e => { setQuery(e.target.value); if (!searchOpen) setSearchOpen(true) }}
            onFocus={() => { if (!searchOpen) setSearchOpen(true) }}
            onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); e.currentTarget.blur(); closeSearch() } }}
          />
          {(query || searchType || searchFrom || searchTo) && (
            <button className="topbar-search-clear" onClick={clearSearch} title="Clear search"><CloseIcon size={13} /></button>
          )}
        </div>

        {/* Pre-gen progress */}
        {pregenStatus?.running && (
          <div className="pregen-progress" title={`Generating thumbnails: ${pregenStatus.done}/${pregenStatus.total}`}>
            <div className="pregen-bar" style={{width: `${Math.round(pregenStatus.done/pregenStatus.total*100)}%`}} />
            <span className="pregen-label"><GearIcon size={11} /> {Math.round(pregenStatus.done/pregenStatus.total*100)}%</span>
          </div>
        )}

        {/* Toolbar — integrated into topbar */}
        {!isSpecialPath(path) && (
          <div className="topbar-toolbar">
            {adminToken && (
              <button
                className={`select-toggle ${selectMode ? 'select-toggle-active' : ''}`}
                onClick={() => { setSelectMode(v => !v); setSelItems(new Set()) }}
              >
                {selectMode ? <CloseIcon size={15} /> : <SquareIcon size={15} />}
              </button>
            )}
            {/* Type filter. Folders always stay visible under every filter, so a
                chip can never strand you somewhere you can't navigate out of. */}
            {!searchActive && (hasPhotos || hasVideos) && (
              <div className="type-chips type-chips-bar" role="tablist" aria-label="Filter by type">
                {[['all', 'All'], ['photo', 'Photos'], ['video', 'Videos']].map(([val, label]) => (
                  <button
                    key={val}
                    role="tab"
                    aria-selected={typeFilter === val}
                    className={`type-chip ${typeFilter === val ? 'type-chip-on' : ''}`}
                    onClick={() => setTypeFilter(val)}
                  >{label}</button>
                ))}
              </div>
            )}
            <div className="toolbar-group">
              <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="name">Name</option>
                <option value="date">Date</option>
                <option value="size">Size</option>
                <option value="type">Type</option>
              </select>
              <button className="sort-dir-btn" onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}>
                {sortDir === 'asc' ? <ArrowUpIcon size={14} /> : <ArrowDownIcon size={14} />}
              </button>
            </div>
            <button
              className={`select-toggle ${folderDupes ? 'select-toggle-active' : ''}`}
              onClick={() => { closeSearch(); setFolderDupes(v => !v) }}
              title={folderDupes ? 'Back to this folder' : 'Find duplicates in this folder'}
            >
              <CopyIcon size={15} />
            </button>
          </div>
        )}

        {/* Wraps the bar onto a second row on phones (see the mobile rules in
            App.css); collapsed to nothing on desktop. */}
        <div className="topbar-break" aria-hidden="true" />

        {/* Upload is the one action people come here to perform, so it gets a
            filled button rather than hiding behind the sidebar inbox. It sits
            outside .topbar-right so the mobile bar can order it onto the second
            row — inside that group it made row one too wide to fit. */}
        <button className="upload-cta" onClick={() => uploadInputRef.current?.click()} title="Upload photos and videos to the inbox">
          <UploadIcon size={14} /><span className="upload-cta-text">Upload Photos</span>
        </button>
        <input
          ref={uploadInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          style={{ display: 'none' }}
          onChange={e => { if (e.target.files?.length) uploadFiles(e.target.files); e.target.value = '' }}
        />

        <div className="topbar-right" ref={userMenuRef}>
          <button
            className={`user-chip user-chip-btn ${userMenu ? 'user-chip-open' : ''}`}
            onClick={() => setUserMenu(v => !v)}
            aria-haspopup="menu"
            aria-expanded={userMenu}
            title={`${me.username} — ${me.role === 'admin' ? 'Administrator' : 'View-only'}`}
          >
            {me.role === 'admin' ? <UnlockIcon size={13} /> : <LockIcon size={13} />}
            <span className="user-chip-avatar" aria-hidden="true">{(me.username || '?').charAt(0).toUpperCase()}</span>
            <span className="user-chip-name">{me.username}</span>
            <span className="user-chip-caret" aria-hidden="true"><ChevronDown /></span>
          </button>
          {userMenu && (
            <div className="user-menu" role="menu">
              <div className="user-menu-head">
                <span className="user-menu-name">{me.username}</span>
                <span className="user-menu-role">{me.role === 'admin' ? 'Administrator' : 'View-only'}</span>
              </div>
              {/* Phones hide the Upload button to keep the bar to browsing, so
                  this is where uploading from a phone lives instead. */}
              <button className="user-menu-item user-menu-phone" role="menuitem" onClick={() => { setUserMenu(false); uploadInputRef.current?.click() }}>
                <UploadIcon size={14} /> Upload photos
              </button>
              <button className="user-menu-item" role="menuitem" onClick={() => { setUserMenu(false); handleLogout() }}>
                <LogoutIcon size={14} /> Log out
              </button>
            </div>
          )}
        </div>

      </header>

      {/* ── Body ── */}
      <div className="app-body">

        {/* Dimmed scrim behind the slide-over sidebar */}
        {sidebarOpen && <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />}

        {/* Sidebar */}
        <div className={`sidebar-wrap ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
          <Sidebar currentPath={path} onNavigate={p => { navigate(p); setSidebarOpen(false) }} onFileMoved={handleFileMoved} reloadKey={treeVersion} onShowStats={() => { setShowStats(true); setSidebarOpen(false) }} onShowSettings={() => { setShowSettings(true); setSidebarOpen(false) }} uploadFolderName={uploadFolderName} onUpload={handleUploadDrop} />
        </div>

        {/* Main content */}
        <main
          className={`main ${marquee ? 'marquee-active' : ''}`}
          ref={mainScrollRef}
          onMouseDown={onGridMouseDown}
          onDragOver={e => { if (e.dataTransfer.types.includes('Files') && !e.dataTransfer.types.includes('application/photo-share')) { e.preventDefault(); setDropZone(true) } }}
          onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDropZone(false) }}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files.length) handleUploadDrop(e.dataTransfer.files) }}
        >
          {/* Page header — the folder's identity and size, stated plainly. The
              address bar shows the same trail compressed into the top bar; this
              is the one the eye lands on when a page loads. */}
          {!isSpecialPath(path) && !searchActive && (
            <header className="page-head">
              <h1 className="page-title">
                {path ? path.split('/').pop() : <>
                  <span className="page-title-wide">All Photos</span>
                  <span className="page-title-phone">Library</span>
                </>}
                {/* Phones drop the summary line and fold the total into the title. */}
                <span className="page-title-count">({entries.length.toLocaleString()} item{entries.length === 1 ? '' : 's'})</span>
              </h1>
              <div className="page-sub">{pageSummary}</div>
              <nav className={`page-crumbs ${path ? '' : 'page-crumbs-root'}`} aria-label="Breadcrumb">
                {crumbTrail.map((c, i) => (
                  <span key={c.path || 'root'} className="page-crumb">
                    {i > 0 && <span className="page-crumb-sep" aria-hidden="true"><ChevronRight /></span>}
                    {i === crumbTrail.length - 1
                      ? <span className="page-crumb-cur" aria-current="page">{c.label}</span>
                      : <button className="page-crumb-btn" onClick={() => navigate(c.path)}>{c.label}</button>}
                  </span>
                ))}
              </nav>
            </header>
          )}

          {/* Phone-only copy of the type filter — see .type-chips-page in the CSS
              for why the top bar can't hold it at that width. */}
          {/* On phones this row is also where sorting lives, since the top bar
              there is cut down to navigation. Shown even in folders with no
              loose files so the row (and the sort control) doesn't come and go. */}
          {!isSpecialPath(path) && !searchActive && (
            <div className="type-chips type-chips-page">
              <div className="type-chips-group" role="tablist" aria-label="Filter by type">
                {[['all', 'All', null], ['photo', 'Photos', <ImageIcon key="i" size={14} />], ['video', 'Videos', <PlayIcon key="p" size={13} />]].map(([val, label, icon]) => (
                  <button
                    key={val}
                    role="tab"
                    aria-selected={typeFilter === val}
                    className={`type-chip ${typeFilter === val ? 'type-chip-on' : ''}`}
                    onClick={() => setTypeFilter(val)}
                  >{icon}{label}</button>
                ))}
              </div>
              {/* A native select under a square icon: one tap opens the phone's
                  own picker with field and direction together. */}
              <label className="chips-sort" title="Sort">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
                </svg>
                <select
                  aria-label="Sort"
                  value={`${sortBy}-${sortDir}`}
                  onChange={e => { const [b, d] = e.target.value.split('-'); setSortBy(b); setSortDir(d) }}
                >
                  <option value="name-asc">Name (A–Z)</option>
                  <option value="name-desc">Name (Z–A)</option>
                  <option value="date-desc">Newest first</option>
                  <option value="date-asc">Oldest first</option>
                  <option value="size-desc">Largest first</option>
                  <option value="size-asc">Smallest first</option>
                  <option value="type-asc">Type</option>
                  {sortBy === 'type' && sortDir === 'desc' && <option value="type-desc">Type (reversed)</option>}
                </select>
              </label>
            </div>
          )}

          {/* Special views */}
          {path === TRASH_PATH && <TrashView />}
          {path === DUPES_PATH && <DuplicatesView />}
          {path === MEMORIES_PATH && <MemoriesView onOpen={setSelected} onItems={setViewMedia} />}
          {path === MAP_PATH && <MapView onOpen={setSelected} onItems={setViewMedia} />}
          {path === TIMELINE_PATH && <TimelineView onOpen={setSelected} onItems={setViewMedia} />}
          {path === FAVORITES_PATH && <FavoritesView onOpen={setSelected} onItems={setViewMedia} version={favVersion} />}
          {path === PRIVATE_PATH && (
            <PrivateView
              onOpen={setSelected}
              onItems={setViewMedia}
              version={privVersion}
              onUnlock={togglePrivate}
              onNavigate={navigate}
            />
          )}
          {path === PEOPLE_PATH && <PeopleView onOpen={setSelected} onItems={setViewMedia} />}
          {isSpecialPath(path) ? null : folderDupes ? (
            <DuplicatesView
              scopePath={path}
              recursive={folderDupesDeep}
              onClose={() => setFolderDupes(false)}
              onToggleRecursive={() => setFolderDupesDeep(v => !v)}
            />
          ) : (<>
          {/* Search bar — opens from the toolbar magnifier, results fill the grid */}
          {searchOpen && (
            <div className="grid-search">
              <div className="grid-search-row">
                {/* The text input lives in the top bar now — two fields bound to
                    the same query would be a trap. What's left is the controls
                    that only matter while a search is open. */}
                {aiReady && (
                  <button
                    className={`grid-search-btn ${smart ? 'active' : ''}`}
                    onClick={() => setSmart(v => !v)}
                    title={smart ? 'Smart search on — matches by image content' : 'Smart search — find photos by what they show'}
                  ><SparkleIcon size={14} /></button>
                )}
                {!smart && (
                  <button
                    className={`grid-search-btn ${showFilters ? 'active' : ''}`}
                    onClick={() => setShowFilters(v => !v)}
                    title="Filters"
                  ><FilterIcon size={14} /></button>
                )}
                {(query || searchType || searchFrom || searchTo) && (
                  <button className="grid-search-btn" onClick={clearSearch} title="Clear"><CloseIcon size={14} /></button>
                )}
              </div>

              {showFilters && !smart && (
                <div className="grid-search-filters">
                  <select className="sort-select" value={searchType} onChange={e => setSearchType(e.target.value)}>
                    <option value="">All types</option>
                    <option value="image">Photos only</option>
                    <option value="video">Videos only</option>
                  </select>
                  <input type="date" className="search-date" value={searchFrom} onChange={e => setSearchFrom(e.target.value)} title="From date" />
                  <input type="date" className="search-date" value={searchTo}   onChange={e => setSearchTo(e.target.value)}   title="To date" />
                </div>
              )}

              {aiReady && smart && (
                <div className="grid-search-hint">
                  {ai?.running
                    ? `Indexing photos… ${ai.processed}/${ai.total}`
                    : `Smart search over ${ai?.indexed || 0} photo${ai?.indexed === 1 ? '' : 's'}`}
                </div>
              )}
              {searchActive && !searching && results && (
                <div className="grid-search-hint">
                  {results.length} result{results.length === 1 ? '' : 's'}
                  {smart ? ' by image content' : ' across your library'}
                </div>
              )}
            </div>
          )}

          {/* Status messages */}
          {(batchStatus || uploadStatus) && (
            <div style={{padding:'6px 0'}}>
              <span className="batch-status">{batchStatus || uploadStatus}</span>
              {/* Uploads are filed into dated folders, which is rarely the
                  folder you were looking at — so offer the way there. */}
              {!batchStatus && uploadDest && uploadDest !== path && (
                <button className="upload-dest-btn" onClick={() => { setUploadStatus(null); setUploadDest(null); navigate(uploadDest) }}>
                  Take me there →
                </button>
              )}
            </div>
          )}
          {searchActive ? (<>
            {searching && <div className="status"><div className="spinner" /><span>Searching…</span></div>}
            {!searching && gridItems.length === 0 && (
              <div className="status muted">No results for “{query.trim() || 'those filters'}”.</div>
            )}
          </>) : (<>
            {loading && (
              <div className="status"><div className="spinner" /><span>Loading…</span></div>
            )}
            {error && <div className="status error">⚠ {error}</div>}
            {!loading && !error && entries.length === 0 && (
              <div className="status muted">No photos, videos or folders here.</div>
            )}
            {/* The folder has contents but the filter hides all of them. Now
                that the filter persists across folders this is easy to land in,
                and an unexplained blank grid would look like an empty folder. */}
            {!loading && !error && entries.length > 0 && gridItems.length === 0 && (
              <div className="status muted">
                Nothing here matches the {typeFilter === 'video' ? 'Videos' : 'Photos'} filter.
                <button className="inline-link" onClick={() => setTypeFilter('all')}>Show all</button>
              </div>
            )}
          </>)}
          {(searchActive ? !searching && gridItems.length > 0 : !loading && !error && gridItems.length > 0) && (
            <div
              className={`grid grid-${gridSize} grid-enter`}
              key={searchActive ? 'search' : path}
              onTouchStart={onGridTouchStart}
              onTouchMove={onGridTouchMove}
              onTouchEnd={onGridTouchEnd}
              onTouchCancel={() => { clearTimeout(pressRef.current?.timer); pressRef.current = null }}
              onClickCapture={onGridClickCapture}
              onContextMenu={e => { if (pressRef.current) e.preventDefault() }}
            >
              {gridItems.map((entry, idx) => (
                entry.isVideo
                  ? <VideoCard key={entry.path} entry={entry} onOpenModal={setSelected} playingPath={playingPath} setPlayingPath={setPlayingPath} focused={gridFocus === idx} onFocus={() => setGridFocus(idx)} />
                  : entry.isDir
                  ? (
                    <div
                      key={entry.path}
                      role="button"
                      tabIndex={0}
                      className={`card card-folder ${gridFocus === idx ? 'card-grid-focus' : ''} ${selItems.has(entry.path) ? 'card-selected' : ''}`}
                      onClick={e => {
                        setGridFocus(idx)
                        // In select mode a click picks the folder rather than
                        // opening it, so folders can be moved like files.
                        const additive = e.metaKey || e.ctrlKey
                        if (selectMode || additive || e.shiftKey) { e.preventDefault(); toggleSelect(entry.path, { shift: e.shiftKey, additive }); return }
                        openFolder(entry.path)
                      }}
                      onKeyDown={e => {
                        if (e.key !== 'Enter' && e.key !== ' ') return
                        e.preventDefault(); setGridFocus(idx)
                        if (selectMode) { toggleSelect(entry.path, {}); return }
                        openFolder(entry.path)
                      }}
                      title={entry.name}
                      style={{position:'relative'}}
                    >
                      {selectMode && <div className="card-checkbox">{selItems.has(entry.path) ? '✓' : ''}</div>}
                      {!selectMode && <TrashBtn entry={entry} />}
                      {entry.private && <div className="card-private-badge" title="Only Me — hidden from everyone else"><LockIcon size={11} /></div>}
                      <FolderThumb folderPath={entry.path} />
                      <div className="card-label">
                        <div className="card-label-text">
                          <span className="card-label-name">{entry.name}</span>
                          <span className="card-label-meta">{folderCaption(entry)}</span>
                        </div>
                        <span className="card-label-chev"><ChevronRight /></span>
                      </div>
                    </div>
                  ) : (
                    <PhotoCard key={entry.path} entry={entry} onOpen={setSelected} adminToken={adminToken} selectMode={selectMode} isSelected={selItems.has(entry.path)} onToggle={toggleSelect} onDeleteRequest={handleDeleteRequest} focused={gridFocus === idx} onFocus={() => setGridFocus(idx)} selItems={selItems} />
                  )
              ))}
            </div>
          )}
          </>)}
        </main>
      </div>

      {/* ── Lightbox / video modal ── */}
      {selected && ReactDOM.createPortal((
        <div className="modal" onClick={closeModal}
          onTouchStart={e => { e._touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
          onTouchEnd={e => {
            const s = e._touchStart || e.currentTarget._touchStart
            if (!s) return
            const dx = e.changedTouches[0].clientX - s.x
            const dy = e.changedTouches[0].clientY - s.y
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
              e.stopPropagation()
              if (dx < 0) showNext(); else showPrev()
            } else if (dy > 80 && Math.abs(dy) > Math.abs(dx)) {
              closeModal()
            }
          }}
        >

          {/* Top bar */}
          <div className="modal-bar" onClick={e => e.stopPropagation()}>
            <span className="modal-name">{selected.name}</span>
            <div className="modal-actions">
              {/* Rotation — admin only, non-video, non-HEIC photos */}
              {adminToken && !selected.isVideo && !/\.(heic|heif)$/i.test(selected.name) && (
                <>
                  <button className="modal-btn modal-btn-desk" title="Rotate 90° left" onClick={async () => {
                    await adminFetch(`/api/admin/rotate?path=${encodeURIComponent(selected.path)}&angle=270`, null, { method:'POST' })
                    setSelected(s => ({...s, _v: Date.now()}))
                  }}><RotateCcwIcon size={14} /></button>
                  <button className="modal-btn modal-btn-desk" title="Rotate 90° right" onClick={async () => {
                    await adminFetch(`/api/admin/rotate?path=${encodeURIComponent(selected.path)}&angle=90`, null, { method:'POST' })
                    setSelected(s => ({...s, _v: Date.now()}))
                  }}><RotateCwIcon size={14} /></button>
                </>
              )}
              <button
                className={`modal-btn ${favorites.has(selected.path) ? 'modal-btn-fav' : ''}`}
                title={favorites.has(selected.path) ? 'Remove from favorites' : 'Add to favorites'}
                onClick={() => toggleFavorite(selected.path)}
              ><StarIcon size={14} filled={favorites.has(selected.path)} /></button>
              {adminToken && (
                <button
                  className={`modal-btn modal-btn-desk ${privatePaths.has(selected.path) ? 'modal-btn-private' : ''}`}
                  title={privatePaths.has(selected.path)
                    ? 'Only Me — hidden from everyone else. Click to unlock.'
                    : 'Only Me — hide this from everyone else'}
                  onClick={() => togglePrivate(selected.path)}
                >{privatePaths.has(selected.path) ? <LockIcon size={14} /> : <UnlockIcon size={14} />}</button>
              )}
              <a
                href={`/api/${selected.isVideo ? 'video' : 'photo'}?path=${encodeURIComponent(selected.path)}`}
                download={selected.name}
                className="modal-btn"
              ><DownloadIcon size={14} /> Download</a>
              {adminToken && (
                <button
                  className="modal-btn modal-btn-danger modal-btn-desk"
                  onClick={async () => {
                    const r = await adminFetch(`/api/admin/delete?path=${encodeURIComponent(selected.path)}`, null, { method: 'DELETE' })
                    if (r.ok) {
                      setEntries(prev => prev.filter(e => e.path !== selected.path))
                      closeModal()
                    }
                  }}
                ><TrashIcon size={14} /> Delete</button>
              )}
              <button className="modal-btn" onClick={closeModal}><CloseIcon size={14} /> Close</button>
            </div>
          </div>

          {/* Body: player + optional video playlist */}
          <div className="modal-body-wrap modal-has-playlist" onClick={e => { e.stopPropagation(); if (e.target === e.currentTarget) closeModal() }}>

            {/* Player area. A tap on the empty space around the photo or video
                closes the viewer; taps on the media and its buttons don't. */}
            <div className="modal-player" onClick={e => { if (e.target === e.currentTarget) closeModal() }}>
              {photoIndex > 0 && (
                <button className="nav-btn nav-prev" onClick={showPrev} title="Previous (←)">‹</button>
              )}
              {selected.isVideo ? (
                <video
                  key={selected.path}
                  className="modal-video"
                  src={`/api/video?path=${encodeURIComponent(selected.path)}`}
                  controls autoPlay
                />
              ) : (
                <img
                  className="modal-img"
                  src={`/api/photo?path=${encodeURIComponent(selected.path)}${selected._v ? `&v=${selected._v}` : ''}`}
                  alt={selected.name}
                />
              )}
              {photoIndex < media.length - 1 && (
                <button className="nav-btn nav-next" onClick={showNext} title="Next (→)">›</button>
              )}
            </div>

            {/* Media strip — all photos & videos in this folder */}
            <div className="modal-playlist">
              <div className="playlist-header">
                {isSpecialPath(path) ? 'In this view' : 'In this folder'}
                <span className="playlist-count">{media.length}</span>
              </div>
              <div className="playlist-items">
                {media.map((item, i) => {
                  const active = item.path === selected.path
                  return (
                    <button
                      key={item.path}
                      className={`playlist-item ${active ? 'playlist-item-active' : ''}`}
                      onClick={() => setSelected(item)}
                    >
                      <div className="playlist-thumb-wrap">
                        <img
                          className="playlist-thumb"
                          src={`/api/thumb?path=${encodeURIComponent(item.path)}`}
                          alt={item.name}
                          loading="lazy"
                        />
                        {active && (
                          <div className="playlist-playing-badge">
                            {item.isVideo ? <PlayIcon size={11} /> : <ImageIcon size={11} />}
                          </div>
                        )}
                        {item.isVideo && !active && (
                          <div className="playlist-video-badge"><PlayIcon size={10} /></div>
                        )}
                      </div>
                      <div className="playlist-info">
                        <div className="playlist-name">{item.name}</div>
                        <div className="playlist-num">#{i + 1}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

          </div>
        </div>
      ), document.body)}

      {/* ── Admin modals ── */}
      {/* Drop zone overlay */}
      {dropZone && (
        <div className="upload-dropzone">
          <div className="upload-dropzone-inner">
            <div style={{display:'flex', justifyContent:'center'}}><UploadIcon size={44} /></div>
            <div>Drop files to upload to this folder</div>
          </div>
        </div>
      )}

      {/* Upload loading overlay */}
      {uploading && (
        <div className="upload-dropzone">
          <div className="upload-dropzone-inner">
            <div className="spinner" />
            <div>{uploadStatus}</div>
          </div>
        </div>
      )}


      {showRename && (
        <BatchRenameModal
          paths={[...selItems]}
          adminToken={adminToken}
          onClose={() => setShowRename(false)}
          onDone={(errs) => {
            setShowRename(false)
            clearSelect()
            setBatchStatus(errs === 0 ? '✓ Files renamed' : `Done with ${errs} error(s)`)
            setTimeout(() => setBatchStatus(null), 3000)
            reload() // renamed files need fresh paths
          }}
        />
      )}
      {showStats && <StatsModal onClose={() => setShowStats(false)} />}
      {showSettings && <SettingsModal adminToken={adminToken} onClose={() => setShowSettings(false)} />}
      {showQR && <QRModal onClose={() => setShowQR(false)} />}
      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}
      {marquee && (
        <div className="marquee" style={{
          left: Math.min(marquee.x0, marquee.x1),
          top: Math.min(marquee.y0, marquee.y1),
          width: Math.abs(marquee.x1 - marquee.x0),
          height: Math.abs(marquee.y1 - marquee.y0),
        }} />
      )}
      {deleteTarget && (
        <DeleteConfirm
          entry={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {/* ── Folder picker for copy/move ── */}
      {pickerAction && (
        <FolderPicker
          title={pickerAction === 'copy' ? 'Copy to…' : 'Move to…'}
          confirmLabel={pickerAction === 'copy' ? 'Copy here' : 'Move here'}
          onConfirm={dest => { setPickerAction(null); batchAction(pickerAction, dest) }}
          onClose={() => setPickerAction(null)}
        />
      )}

      {/* ── Floating selection action bar ── */}
      {selectMode && (
        <div className="sel-bar">
          <button className="sel-bar-btn sel-bar-x" onClick={clearSelect} title="Cancel selection" aria-label="Cancel selection"><CloseIcon size={15} /></button>
          <span className="sel-count">{selItems.size} selected</span>
          <button className="sel-bar-btn sel-bar-all" onClick={selectAll}><span className="sel-bar-ico"><CheckIcon size={17} /></span>Select all</button>
          {/* Phone actions: what you'd want to do with photos picked on a phone. */}
          {canShareFiles && (
            <button className="sel-bar-action sel-bar-phone" disabled={selFileCount === 0 || shareState === 'preparing'} onClick={shareSelected}>
              <ShareIcon size={17} />
              {shareState === 'preparing' ? 'Preparing…' : Array.isArray(shareState) ? 'Tap to share' : 'Share'}
            </button>
          )}
          <button className="sel-bar-action sel-bar-phone" disabled={selFileCount === 0} onClick={downloadSelected}>
            <DownloadIcon size={17} /> Download
          </button>
          <div className="sel-bar-divider sel-bar-desk" />
          <button className="sel-bar-action sel-bar-desk" disabled={selItems.size === 0} onClick={() => setShowRename(true)}><PencilIcon size={14} /> Rename</button>
          {/* Copying a folder would need a recursive copy the server doesn't do,
              so it's disabled rather than left to fail per-item with an error
              the user can't act on. Move and Delete both work on folders. */}
          <button
            className="sel-bar-action sel-bar-desk"
            disabled={selItems.size === 0 || selHasFolder}
            title={selHasFolder ? "Folders can't be copied — move them instead" : undefined}
            onClick={() => setPickerAction('copy')}
          ><CopyIcon size={14} /> Copy</button>
          <button className="sel-bar-action sel-bar-desk" disabled={selItems.size === 0} onClick={() => setPickerAction('move')}><ScissorsIcon size={14} /> Move</button>
          <div className="sel-bar-divider sel-bar-desk" />
          <button className="sel-bar-action sel-bar-danger sel-bar-desk" disabled={selItems.size === 0} onClick={() => batchAction('delete')}><TrashIcon size={14} /> Delete</button>
        </div>
      )}

    </div>
    </SelectCtx.Provider>
    </AdminCtx.Provider>
  )
}
