'use client'

import { useState, useEffect, useRef } from 'react'
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Volume2,
  Trash2,
  FileText
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

export default function DialerPage() {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [callId, setCallId] = useState<string | null>(null)
  const [callStatus, setCallStatus] = useState<string>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [seconds, setSeconds] = useState(0)
  const [finalCallLog, setFinalCallLog] = useState<any | null>(null)
  const [isEnding, setIsEnding] = useState(false)

  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const handleDialClick = (digit: string) => {
    if (callStatus !== 'idle' && callStatus !== 'ended' && callStatus !== 'error') return
    if (phoneNumber === '' && digit !== '+') {
      setPhoneNumber('+' + digit)
    } else {
      setPhoneNumber(prev => prev + digit)
    }
  }

  const handleBackspace = () => {
    if (callStatus !== 'idle' && callStatus !== 'ended' && callStatus !== 'error') return
    setPhoneNumber(prev => prev.slice(0, -1))
  }

  const handleClear = () => {
    if (callStatus !== 'idle' && callStatus !== 'ended' && callStatus !== 'error') return
    setPhoneNumber('')
  }

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const s = secs % 60
    return `${mins}:${s < 10 ? '0' : ''}${s}`
  }

  const startCall = async () => {
    if (!phoneNumber || !phoneNumber.startsWith('+')) {
      toast.error('Please enter a valid phone number starting with +')
      return
    }

    setCallStatus('placing')
    setErrorMessage(null)
    setSeconds(0)
    setFinalCallLog(null)

    try {
      const res = await fetch('/api/vapi/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Failed to place call')

      setCallId(data.callId)
      setCallStatus(data.status || 'ringing')
      toast.success('Call initiated!')
      startPolling(data.callId)
    } catch (err: any) {
      setCallStatus('error')
      setErrorMessage(err.message || 'Failed to connect')
      toast.error(err.message || 'Failed to initiate call')
    }
  }

  const endCall = async () => {
    if (!callId) return
    setIsEnding(true)
    const toastId = toast.loading('Ending call...')

    try {
      const res = await fetch(`/api/vapi/call/${callId}`, { method: 'POST' })
      if (!res.ok) throw new Error('Failed to end call')
      toast.success('Call ended successfully', { id: toastId })
    } catch (err: any) {
      toast.error(err.message || 'Error ending call', { id: toastId })
    } finally {
      setIsEnding(false)
    }
  }

  const startPolling = (id: string) => {
    if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current)
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/vapi/call/${id}`)
        const data = await res.json()
        if (!res.ok) throw new Error('Polling error')

        const newStatus = data.status
        if (newStatus === 'ended' || newStatus === 'completed' || newStatus === 'missed') {
          setCallStatus('ended')
          if (data.call) setFinalCallLog(data.call)
          stopPolling()
        } else {
          setCallStatus(newStatus)
        }
      } catch (err) {
        console.error(err)
      }
    }, 2000)
  }

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
  }

  useEffect(() => {
    if (callStatus === 'in-progress') {
      if (!timerIntervalRef.current) {
        timerIntervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
      }
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    }
  }, [callStatus])

  useEffect(() => {
    return () => stopPolling()
  }, [])

  const dialButtons = [
    { num: '1', letters: ' ' }, { num: '2', letters: 'ABC' }, { num: '3', letters: 'DEF' },
    { num: '4', letters: 'GHI' }, { num: '5', letters: 'JKL' }, { num: '6', letters: 'MNO' },
    { num: '7', letters: 'PQRS' }, { num: '8', letters: 'TUV' }, { num: '9', letters: 'WXYZ' },
    { num: '+', letters: ' ' }, { num: '0', letters: '+' }, { num: '⌫', letters: 'DEL' },
  ]

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-black text-text-primary">Test Call Dialer</h1>
        <p className="text-sm text-text-muted font-medium mt-1">Place and monitor outbound Vapi calls</p>
      </div>

      {/* Status Bar */}
      {callId && (
        <div className="bg-surface border border-border rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] font-mono text-text-muted">
              ID: {callId.slice(0, 12)}...
            </Badge>
            <Badge className={`text-[9px] font-black uppercase ${
              callStatus === 'ended' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
              callStatus === 'error' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
              callStatus === 'in-progress' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
              callStatus === 'ringing' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
              'bg-primary/10 text-primary border-primary/20'
            }`}>
              {callStatus === 'placing' && <Loader2 className="w-3 h-3 animate-spin mr-1" />}
              {callStatus.toUpperCase()}
            </Badge>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Dialpad */}
        <Card className="p-6 bg-surface border-border flex flex-col items-center gap-6">
          <div className="w-full">
            <Input
              type="tel"
              placeholder="+14155552671"
              className="h-14 text-center text-xl font-mono font-bold bg-surface2 border-border text-text-primary"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={callStatus !== 'idle' && callStatus !== 'ended' && callStatus !== 'error'}
            />
          </div>

          <div className="grid grid-cols-3 gap-4 w-full max-w-[280px]">
            {dialButtons.map((btn) => (
              <button
                key={btn.num}
                onClick={() => btn.num === '⌫' ? handleBackspace() : handleDialClick(btn.num)}
                disabled={callStatus !== 'idle' && callStatus !== 'ended' && callStatus !== 'error'}
                className="w-full aspect-square rounded-full border border-border bg-surface2 hover:bg-surface text-text-primary flex flex-col justify-center items-center active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed outline-none"
              >
                <span className="text-xl font-bold leading-none">{btn.num}</span>
                <span className="text-[8px] text-text-muted mt-0.5">{btn.letters}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full">
            <Button
              variant="outline"
              size="icon"
              className="h-12 w-12 border-border bg-surface2 text-text-muted hover:text-text-primary shrink-0"
              onClick={handleClear}
              disabled={callStatus !== 'idle' && callStatus !== 'ended' && callStatus !== 'error'}
            >
              <Trash2 className="w-4 h-4" />
            </Button>

            {callStatus === 'idle' || callStatus === 'ended' || callStatus === 'error' ? (
              <Button
                onClick={startCall}
                className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider gap-2"
              >
                <PhoneCall className="w-4 h-4" />
                Call Assistant
              </Button>
            ) : (
              <Button
                onClick={endCall}
                disabled={isEnding}
                className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider gap-2"
              >
                {isEnding ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <PhoneOff className="w-4 h-4" />
                )}
                End Call
              </Button>
            )}
          </div>
        </Card>

        {/* Status Monitor */}
        <Card className="p-6 bg-surface border-border flex flex-col justify-between min-h-[400px]">
          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted">Status Monitor</h3>
            <div className="bg-surface2 border border-border rounded-xl p-6 flex flex-col items-center justify-center min-h-[200px]">
              <div className="text-center space-y-2">
                {callStatus === 'idle' && (
                  <>
                    <Phone className="w-10 h-10 text-text-muted mx-auto" />
                    <p className="text-text-muted font-bold text-sm">Ready to dial</p>
                    <p className="text-[10px] text-text-muted/60">Enter a number and press call</p>
                  </>
                )}
                {callStatus === 'placing' && (
                  <>
                    <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
                    <p className="text-primary font-bold text-sm">Placing Call...</p>
                    <p className="text-[10px] text-text-muted">Initiating outbound call</p>
                  </>
                )}
                {callStatus === 'ringing' && (
                  <>
                    <Volume2 className="w-10 h-10 text-blue-400 animate-pulse mx-auto" />
                    <p className="text-blue-400 font-bold text-sm">Ringing...</p>
                    <p className="text-[10px] text-text-muted">Waiting for pickup</p>
                  </>
                )}
                {callStatus === 'in-progress' && (
                  <>
                    <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto">
                      <PhoneCall className="w-7 h-7 text-emerald-500 animate-pulse" />
                    </div>
                    <p className="text-emerald-500 font-bold text-sm">Connected</p>
                    <p className="font-mono text-3xl font-black text-text-primary">{formatTime(seconds)}</p>
                  </>
                )}
                {callStatus === 'ended' && (
                  <>
                    <CheckCircle2 className="w-10 h-10 text-amber-500 mx-auto" />
                    <p className="text-amber-500 font-bold text-sm">Call Ended</p>
                    {finalCallLog?.duration_seconds !== undefined && (
                      <p className="font-mono text-sm text-text-muted">
                        Duration: {formatTime(finalCallLog.duration_seconds)}
                      </p>
                    )}
                  </>
                )}
                {callStatus === 'error' && (
                  <>
                    <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
                    <p className="text-red-500 font-bold text-sm">Error</p>
                    <p className="text-xs text-text-muted max-w-[240px]">{errorMessage}</p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Call Summary */}
          <div className="border-t border-border pt-4 space-y-3">
            {callId && (
              <p className="text-[10px] font-mono text-text-muted select-all truncate">
                Call ID: {callId}
              </p>
            )}
            {finalCallLog && (
              <div className="bg-surface2 border border-border rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  <span className="text-[9px] font-black uppercase tracking-wider text-text-muted">Summary</span>
                </div>
                <p className="text-xs italic text-text-primary leading-relaxed">
                  &ldquo;{finalCallLog.summary}&rdquo;
                </p>
                <div className="flex items-center justify-between text-[10px] text-text-muted border-t border-border pt-2">
                  <span className="font-mono">Duration: {finalCallLog.duration_seconds}s</span>
                  <span className="font-mono">Cost: ${(finalCallLog.cost_usd || 0).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-text-muted">
                  <span>Status: {finalCallLog.status}</span>
                  <span>Customer: {finalCallLog.customer_name || finalCallLog.customer_phone || 'N/A'}</span>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
