import { X, CalendarDays, ChevronLeft, ChevronRight, ChevronDown, Search, Loader2 } from 'lucide-react'
import { FormEvent, useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { addDoc, collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../context/AuthContext'
import { RemovalsReceiptRecord } from './RemovalsReceiptPdf'

interface RemovalsReceiptModalProps {
  isOpen: boolean
  onClose: () => void
  editReceipt?: RemovalsReceiptRecord | null
}

interface RemovalOrder {
  id: string
  customerName: string
  email: string
  phone: string
  postcode: string
  address: string
  notes: string
  removalDate: string
  totalPrice: string
  advance: string
  advanceDate: string
  paymentMethod?: 'card' | 'cash' | 'both'
  cardAmount?: string
  cashAmount?: string
}

const PAYMENT_METHODS = [
  { value: 'card', label: 'Card' },
  { value: 'cash', label: 'Cash' },
  { value: 'both', label: 'Card and Cash' },
]

const inputClass =
  'w-full px-3 py-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500'

interface ReceiptForm {
  receiptNumber: string
  customerName: string
  email: string
  phone: string
  postcode: string
  address: string
  notes: string
  removalDate: string
  totalPrice: string
  advance: string
  advanceDate: string
  paymentMethod: 'card' | 'cash' | 'both'
  cardAmount?: string
  cashAmount?: string
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0]
}

const emptyReceipt = (): ReceiptForm => ({
  receiptNumber: '',
  customerName: '',
  email: '',
  phone: '',
  postcode: '',
  address: '',
  notes: '',
  removalDate: getTodayDate(),
  totalPrice: '',
  advance: '',
  advanceDate: '',
  paymentMethod: 'card',
  cardAmount: '',
  cashAmount: '',
})

function CustomSelect<T extends string>({ value, onChange, options }: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  const [open, setOpen] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        btnRef.current && !btnRef.current.contains(e.target as Node) &&
        listRef.current && !listRef.current.contains(e.target as Node)
      ) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleOpen = () => {
    if (btnRef.current) setRect(btnRef.current.getBoundingClientRect())
    setOpen((p) => !p)
  }

  const selected = options.find((o) => o.value === value)

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={handleOpen}
        className="w-full flex items-center justify-between px-3 py-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl text-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
      >
        <span>{selected?.label}</span>
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && rect && createPortal(
        <ul
          ref={listRef}
          style={{ position: 'fixed', top: rect.bottom + 4, left: rect.left, width: rect.width, zIndex: 9999 }}
          className="bg-black border border-white/10 rounded-2xl overflow-hidden shadow-xl"
        >
          {options.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false) }}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                  value === opt.value
                    ? 'bg-white/10 text-white'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>,
        document.body
      )}
    </div>
  )
}

function DatePicker({ value, onChange, required }: { value: string; onChange: (v: string) => void; required?: boolean }) {
  const toDisplay = (iso: string) => {
    if (!iso) return ''
    const [y, m, d] = iso.split('-')
    return `${d}/${m}/${y.slice(2)}`
  }
  const toISO = (display: string) => {
    const match = display.match(/^(\d{2})\/(\d{2})\/(\d{2})$/)
    if (!match) return ''
    const [, d, m, yy] = match
    const year = parseInt(yy) >= 0 ? `20${yy}` : ''
    return `${year}-${m}-${d}`
  }

  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState(() => toDisplay(value))
  const [viewYear, setViewYear] = useState(() => value ? new Date(value).getFullYear() : new Date().getFullYear())
  const [viewMonth, setViewMonth] = useState(() => value ? new Date(value).getMonth() : new Date().getMonth())
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => { setTyped(toDisplay(value)) }, [value])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleTyped = (raw: string) => {
    setTyped(raw)
    if (raw === '') { onChange(''); return }
    const iso = toISO(raw)
    if (iso && !isNaN(new Date(iso).getTime())) {
      const d = new Date(iso)
      setViewYear(d.getFullYear())
      setViewMonth(d.getMonth())
      onChange(iso)
    }
  }

  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa']
  const firstDay = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  while (cells.length % 7 !== 0) cells.push(null)
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`

  const select = (day: number) => {
    const iso = `${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    onChange(iso)
    setTyped(toDisplay(iso))
    setOpen(false)
  }
  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y-1) } else setViewMonth(m => m-1) }
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y+1) } else setViewMonth(m => m+1) }

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl focus-within:ring-2 focus-within:ring-purple-500">
        <input
          type="text"
          value={typed}
          onChange={(e) => handleTyped(e.target.value)}
          placeholder="DD/MM/YY"
          required={required}
          className="flex-1 px-3 py-2 bg-transparent text-gray-300 placeholder-gray-500 focus:outline-none rounded-2xl"
        />
        <button type="button" onClick={() => setOpen(p => !p)} className="pr-3 text-gray-400 hover:text-gray-200">
          <CalendarDays className="w-4 h-4" />
        </button>
      </div>
      {open && (
        <div className="absolute z-[60] mt-1 left-0 w-72 bg-black border border-white/10 rounded-3xl shadow-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <button type="button" onClick={prevMonth} className="p-1 rounded-lg hover:bg-white/10 text-gray-300"><ChevronLeft className="w-4 h-4" /></button>
            <span className="text-sm font-semibold text-gray-200">{MONTHS[viewMonth]} {viewYear}</span>
            <button type="button" onClick={nextMonth} className="p-1 rounded-lg hover:bg-white/10 text-gray-300"><ChevronRight className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-7 mb-1">
            {DAYS.map(d => <div key={d} className="text-center text-xs text-gray-500 font-medium py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-y-1">
            {cells.map((day, i) => {
              if (!day) return <div key={i} />
              const dateStr = `${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
              const isSelected = dateStr === value
              const isToday = dateStr === todayStr
              return (
                <button key={i} type="button" onClick={() => select(day)}
                  className={`w-8 h-8 mx-auto rounded-xl text-xs font-medium transition-colors ${
                    isSelected ? 'bg-purple-600 text-white' :
                    isToday ? 'ring-1 ring-white/20 text-white' :
                    'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}>{day}</button>
              )
            })}
          </div>
          <div className="flex justify-between mt-3 pt-3 border-t border-white/10">
            <button type="button" onClick={() => { onChange(''); setOpen(false) }} className="text-xs text-gray-400 hover:text-white">Clear</button>
            <button type="button" onClick={() => { onChange(todayStr); setOpen(false) }} className="text-xs text-purple-400 hover:text-purple-300">Today</button>
          </div>
        </div>
      )}
    </div>
  )
}

async function generateNextReceiptNumber(): Promise<string> {
  const snap = await getDocs(
    query(collection(db, 'documents'), where('docType', 'in', ['removals_receipt', 'clearance_receipt', 'used_furniture_receipt']))
  )
  const existing = new Set<string>()
  let maxNumber = 0

  snap.forEach((docSnap) => {
    const data = docSnap.data()
    const raw = String(data.invoiceNumber ?? data.receiptNumber ?? '').trim()
    if (!raw) return
    existing.add(raw.toUpperCase())
    const matches = raw.match(/\d+/g)
    if (matches?.length) {
      const parsed = parseInt(matches[matches.length - 1], 10)
      if (!isNaN(parsed) && parsed > maxNumber && parsed < 1000000) {
        maxNumber = parsed
      }
    }
  })

  for (let next = Math.max(1, maxNumber + 1); next <= 999999; next++) {
    const candidate = `REM-REC-${next.toString().padStart(3, '0')}`
    if (!existing.has(candidate)) return candidate
  }

  throw new Error('Receipt number sequence is exhausted.')
}

export default function RemovalsReceiptModal({ isOpen, onClose, editReceipt }: RemovalsReceiptModalProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState<ReceiptForm>(emptyReceipt)
  const [receiptNumberLoading, setReceiptNumberLoading] = useState(false)
  const [savingMode, setSavingMode] = useState<'draft' | 'issued' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [orders, setOrders] = useState<RemovalOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState<string | null>(null)
  const [orderQuery, setOrderQuery] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<RemovalOrder | null>(null)
  const [listOpen, setListOpen] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const inputWrapRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!isOpen) return
    setFormData(emptyReceipt())
    setError(null)
    setSavingMode(null)
    setOrderQuery('')
    setSelectedOrder(null)
    setListOpen(false)
    setOrdersError(null)

    if (editReceipt) {
      setFormData({
        receiptNumber: editReceipt.receiptNumber || editReceipt.invoiceNumber || '',
        customerName: editReceipt.customerName || '',
        email: editReceipt.email || '',
        phone: editReceipt.phone || '',
        postcode: editReceipt.postcode || '',
        address: editReceipt.address || '',
        notes: editReceipt.notes || '',
        removalDate: editReceipt.removalDate || getTodayDate(),
        totalPrice: editReceipt.totalPrice || editReceipt.price || '',
        advance: editReceipt.advance || '',
        advanceDate: editReceipt.advanceDate || '',
        paymentMethod: (editReceipt.paymentMethod as ReceiptForm['paymentMethod']) || 'card',
        cardAmount: editReceipt.cardAmount || '',
        cashAmount: editReceipt.cashAmount || '',
      })
      if (editReceipt.customerName) setOrderQuery(editReceipt.customerName)
      if (editReceipt.orderId) {
        setSelectedOrder({ id: editReceipt.orderId } as RemovalOrder)
      }
    }

    if (!editReceipt?.receiptNumber && !editReceipt?.invoiceNumber) {
      setReceiptNumberLoading(true)
      generateNextReceiptNumber()
        .then((n) => setFormData((p) => ({ ...p, receiptNumber: n })))
        .catch(() => setError('Failed to generate receipt number.'))
        .finally(() => setReceiptNumberLoading(false))
    }

    const load = async () => {
      setOrdersLoading(true)
      try {
        const snap = await getDocs(query(collection(db, 'removalOrders'), orderBy('removalDate', 'desc')))
        setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() } as RemovalOrder)))
      } catch {
        setOrdersError('Failed to load orders. Please try again.')
      } finally {
        setOrdersLoading(false)
      }
    }
    load()
  }, [isOpen, editReceipt])

  // Close suggestions when clicking outside the input or the list
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        inputWrapRef.current && !inputWrapRef.current.contains(e.target as Node) &&
        listRef.current && !listRef.current.contains(e.target as Node)
      ) setListOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const openList = () => {
    if (inputWrapRef.current) setRect(inputWrapRef.current.getBoundingClientRect())
    setListOpen(true)
  }

  const handleQueryChange = (value: string) => {
    setOrderQuery(value)
    if (!listOpen) openList()
  }

  const suggestions = (() => {
    const q = orderQuery.trim().toLowerCase()
    const matches = q
      ? orders.filter((o) =>
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.phone || '').toLowerCase().includes(q) ||
          (o.postcode || '').toLowerCase().includes(q) ||
          (o.address || '').toLowerCase().includes(q)
        )
      : orders
    return matches.slice(0, 8)
  })()

  const handleSelect = (order: RemovalOrder) => {
    setSelectedOrder(order)
    setOrderQuery(order.customerName)
    setListOpen(false)
    setError(null)
    setFormData((p) => ({
      ...p,
      customerName: order.customerName || '',
      email: order.email || '',
      phone: order.phone || '',
      postcode: order.postcode || '',
      address: order.address || '',
      notes: order.notes || '',
      removalDate: order.removalDate || p.removalDate,
      totalPrice: order.totalPrice || '',
      advance: order.advance || '',
      advanceDate: order.advanceDate || '',
      paymentMethod: order.paymentMethod || 'card',
      cardAmount: order.cardAmount || '',
      cashAmount: order.cashAmount || '',
    }))
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const bothSplitRequired = formData.paymentMethod === 'both' && parseFloat(formData.advance) > 0
  const bothTotalTarget = parseFloat(formData.advance) || 0
  const bothSplitError = bothSplitRequired &&
    Math.abs((parseFloat(formData.cardAmount || '0') + parseFloat(formData.cashAmount || '0')) - bothTotalTarget) > 0.001

  const handleBothAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const other = name === 'cardAmount' ? 'cashAmount' : 'cardAmount'
    const numValue = parseFloat(value)
    setFormData(prev => {
      const next = { ...prev, [name]: value } as typeof prev
      if (!isNaN(numValue) && bothTotalTarget > 0 && (prev[other] || '') === '') {
        const otherVal = Math.max(0, bothTotalTarget - numValue)
        next[other] = otherVal.toFixed(2)
      }
      return next
    })
  }

  const isNonNegativeAmount = (raw: string) => {
    if (raw.trim() === '') return false
    const value = Number(raw)
    return Number.isFinite(value) && value >= 0
  }

  const validateReceipt = (targetStatus: 'draft' | 'issued'): string | null => {
    if (!formData.receiptNumber.trim()) return 'Receipt Number is still being generated. Please wait a moment.'
    if (!formData.customerName.trim()) return 'Customer Name is required.'
    if (!formData.removalDate) return 'Removal Date is required.'

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      return 'Please enter a valid email address.'
    }
    if (formData.totalPrice.trim() !== '' && !isNonNegativeAmount(formData.totalPrice)) {
      return 'Total Price must be a non-negative amount.'
    }
    if (formData.advance.trim() !== '' && !isNonNegativeAmount(formData.advance)) {
      return 'Advance Amount must be a non-negative amount.'
    }
    if (bothSplitError) {
      return `Card + Cash must equal £${bothTotalTarget.toFixed(2)}.`
    }

    if (targetStatus === 'issued') {
      if (!formData.phone.trim()) return 'Phone Number is required before issuing the receipt.'
      if (!formData.postcode.trim()) return 'Postcode is required before issuing the receipt.'
      if (!formData.address.trim()) return 'Removal Address is required before issuing the receipt.'
      if (!isNonNegativeAmount(formData.totalPrice)) return 'Total Price is required before issuing the receipt.'
    }

    return null
  }

  const saveReceipt = async (targetStatus: 'draft' | 'issued') => {
    if (savingMode || receiptNumberLoading) return
    setError(null)

    const validationError = validateReceipt(targetStatus)
    if (validationError) {
      setError(validationError)
      return
    }

    setSavingMode(targetStatus)
    try {
      const preservedNumber = formData.receiptNumber.trim()
      const dupSnap = await getDocs(
        query(collection(db, 'documents'), where('invoiceNumber', '==', preservedNumber))
      )
      const duplicateExists = dupSnap.docs.some((d) => d.id !== editReceipt?.id)
      if (duplicateExists) {
        setReceiptNumberLoading(true)
        generateNextReceiptNumber()
          .then((n) => setFormData((p) => ({ ...p, receiptNumber: n })))
          .finally(() => setReceiptNumberLoading(false))
        setError(`Receipt number "${preservedNumber}" is already in use. A new number has been generated. Please save again.`)
        setSavingMode(null)
        return
      }

      const payload = {
        docType: 'removals_receipt',
        category: 'removal',
        status: targetStatus,
        invoiceNumber: preservedNumber,
        receiptNumber: preservedNumber,
        itemName: 'Removals',
        customerName: formData.customerName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        postcode: formData.postcode.trim(),
        address: formData.address.trim(),
        notes: formData.notes.trim(),
        orderId: selectedOrder?.id ?? null,
        sourceCollection: selectedOrder ? 'removalOrders' : null,
        removalDate: formData.removalDate,
        deliveryDate: formData.removalDate,
        price: formData.totalPrice.trim(),
        totalPrice: formData.totalPrice.trim(),
        advance: formData.advance.trim(),
        advanceDate: formData.advance ? formData.advanceDate : '',
        paymentMethod: formData.paymentMethod,
        cardAmount: formData.paymentMethod === 'both' ? (formData.cardAmount || '') : '',
        cashAmount: formData.paymentMethod === 'both' ? (formData.cashAmount || '') : '',
      }

      if (editReceipt) {
        await updateDoc(doc(db, 'documents', editReceipt.id), {
          ...payload,
          updatedAt: serverTimestamp(),
          updatedBy: user?.uid ?? null,
          ...(targetStatus === 'issued'
            ? { issuedAt: serverTimestamp(), issuedBy: user?.uid ?? null }
            : {}),
        })
      } else {
        await addDoc(collection(db, 'documents'), {
          ...payload,
          createdAt: serverTimestamp(),
          createdBy: user?.uid ?? null,
          createdByName: user?.displayName ?? user?.email ?? null,
          ...(targetStatus === 'issued'
            ? { issuedAt: serverTimestamp(), issuedBy: user?.uid ?? null }
            : {}),
        })
      }

      onClose()
    } catch {
      setError('Failed to save the receipt. Please try again.')
      setSavingMode(null)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    saveReceipt('issued')
  }

  if (!isOpen) return null

  const isBusy = savingMode !== null || receiptNumberLoading

  const suggestionList = listOpen && rect ? createPortal(
    <ul
      ref={listRef}
      style={{ position: 'fixed', top: rect.bottom + 4, left: rect.left, width: rect.width, zIndex: 9999 }}
      className="bg-black border border-white/10 rounded-2xl overflow-hidden shadow-xl max-h-64 overflow-y-auto"
    >
      {ordersLoading ? (
        <li className="flex items-center justify-center gap-2 px-4 py-4 text-sm text-gray-400">
          <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
          Loading orders…
        </li>
      ) : ordersError ? (
        <li className="px-4 py-4 text-sm text-red-400">{ordersError}</li>
      ) : suggestions.length === 0 ? (
        <li className="px-4 py-4 text-sm text-gray-500">No matching orders found.</li>
      ) : (
        suggestions.map((order) => (
          <li key={order.id}>
            <button
              type="button"
              onClick={() => handleSelect(order)}
              className="w-full text-left px-4 py-3 text-sm transition-colors hover:bg-white/10"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-white truncate">{order.customerName || '(no name)'}</span>
                <span className="text-xs text-gray-500 truncate">{order.removalDate}</span>
              </div>
              <p className="text-xs text-gray-400 truncate">{order.address}</p>
            </button>
          </li>
        ))
      )}
    </ul>,
    document.body
  ) : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget && savingMode === null) onClose() }}>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />

      <div className="modal-scroll relative w-full max-w-2xl max-h-[73vh] overflow-y-auto backdrop-blur-2xl border border-white/10 rounded-3xl p-8 text-gray-300">
        <div className="flex items-center justify-between pb-4 mb-6">
          <h2 className="text-2xl font-semibold">{editReceipt ? 'Edit Removals Receipt' : 'New Removals Receipt'}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl hover:bg-white/10 transition-colors text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Order search — selecting an order fills in the details below */}
          <div ref={inputWrapRef} className="relative">
            <label htmlFor="orderSearch" className="block text-sm font-medium mb-1">
              Find Order
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <input
                id="orderSearch"
                name="orderSearch"
                type="text"
                value={orderQuery}
                onChange={(e) => handleQueryChange(e.target.value)}
                onFocus={openList}
                autoComplete="off"
                placeholder="Search by customer, phone, postcode, or address"
                className={`${inputClass} pl-9 pr-9`}
              />
              <ChevronDown className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none transition-transform duration-200 ${listOpen ? 'rotate-180' : ''}`} />
            </div>
          </div>
          {suggestionList}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="receiptNumber" className="block text-sm font-medium mb-1">
                Receipt Number
              </label>
              <input
                type="text"
                id="receiptNumber"
                name="receiptNumber"
                value={receiptNumberLoading ? 'Generating…' : formData.receiptNumber}
                readOnly
                tabIndex={-1}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-2xl text-gray-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="customerName" className="block text-sm font-medium mb-1">
                Customer Name
              </label>
              <input
                type="text"
                id="customerName"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="postcode" className="block text-sm font-medium mb-1">
                Postcode
              </label>
              <input
                type="text"
                id="postcode"
                name="postcode"
                value={formData.postcode}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Removal Date</label>
              <DatePicker
                value={formData.removalDate}
                onChange={(v) => setFormData(p => ({ ...p, removalDate: v }))}
                required
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium mb-1">
                Removal Address
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium mb-1">
                Additional Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <label htmlFor="totalPrice" className="block text-sm font-medium mb-1">
                Total Price (£)
              </label>
              <input
                type="number"
                id="totalPrice"
                name="totalPrice"
                value={formData.totalPrice}
                onChange={handleChange}
                onWheel={(e) => e.currentTarget.blur()}
                className={inputClass}
                placeholder="0.00"
                step="0.01"
                required
              />
            </div>

            <div>
              <label htmlFor="advance" className="block text-sm font-medium mb-1">
                Advance Amount
              </label>
              <input
                type="number"
                id="advance"
                name="advance"
                value={formData.advance}
                onChange={handleChange}
                onWheel={(e) => e.currentTarget.blur()}
                className={inputClass}
                placeholder="0.00"
                step="0.01"
              />
            </div>

            {formData.advance && (
              <div>
                <label className="block text-sm font-medium mb-1">Advance Date</label>
                <DatePicker
                  value={formData.advanceDate}
                  onChange={(v) => setFormData(p => ({ ...p, advanceDate: v }))}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Payment Method</label>
              <CustomSelect
                value={formData.paymentMethod}
                onChange={(v) => setFormData(p => ({ ...p, paymentMethod: v, cardAmount: '', cashAmount: '' }))}
                options={PAYMENT_METHODS as { value: 'card' | 'cash' | 'both'; label: string }[]}
              />
            </div>
          </div>

          {bothSplitRequired && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="cardAmount" className="block text-sm font-medium mb-1">
                  Card Amount (of advance)
                </label>
                <input
                  type="number"
                  id="cardAmount"
                  name="cardAmount"
                  value={formData.cardAmount}
                  onChange={handleBothAmountChange}
                  onWheel={(e) => e.currentTarget.blur()}
                  className={inputClass}
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>
              <div>
                <label htmlFor="cashAmount" className="block text-sm font-medium mb-1">
                  Cash Amount (of advance)
                </label>
                <input
                  type="number"
                  id="cashAmount"
                  name="cashAmount"
                  value={formData.cashAmount}
                  onChange={handleBothAmountChange}
                  onWheel={(e) => e.currentTarget.blur()}
                  className={inputClass}
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>
              {bothSplitError && (
                <p className="md:col-span-2 text-sm text-red-400">
                  Card + Cash must equal £{bothTotalTarget.toFixed(2)}
                </p>
              )}
            </div>
          )}

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={savingMode !== null}
              className="px-6 py-2 rounded-2xl bg-black/40 backdrop-blur-xl text-gray-300 hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => saveReceipt('draft')}
              disabled={isBusy}
              className="px-6 py-2 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 text-gray-300 hover:bg-white/10 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingMode === 'draft' && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Draft
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="px-6 py-2 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingMode === 'issued' && <Loader2 className="w-4 h-4 animate-spin" />}
              Issue Receipt
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
