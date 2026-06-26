'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { Language, translations } from '@/lib/translations'

const FILTER_ACCEPT = 1
const FILTER_REJECT = 2

interface LanguageContextProps {
  language: Language
  setLanguage: (lang: Language) => void
}

const LanguageContext = createContext<LanguageContextProps>({
  language: 'en',
  setLanguage: () => {},
})

export const useLanguage = () => useContext(LanguageContext)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')
  const [mounted, setMounted] = useState(false)
  const observerRef = useRef<MutationObserver | null>(null)
  const translateTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    const savedLang = localStorage.getItem('app-language') as Language
    if (savedLang && (savedLang === 'en' || savedLang === 'es' || savedLang === 'pt')) {
      setLanguageState(savedLang)
    }
    setMounted(true)
  }, [])

  const translateText = useCallback((text: string, lang: Language): string => {
    if (lang === 'en') return text
    const trimmed = text.trim()
    if (!trimmed) return text

    const entry = translations[trimmed]
    if (entry?.[lang]) {
      return text.replace(trimmed, entry[lang])
    }

    const lowerTrimmed = trimmed.toLowerCase()
    const matchKey = Object.keys(translations).find(
      key => key.trim().toLowerCase() === lowerTrimmed
    )
    if (matchKey) {
      const matched = translations[matchKey]
      if (matched?.[lang]) {
        return text.replace(trimmed, matched[lang])
      }
    }

    return text
  }, [])

  const translateNode = useCallback((node: Node, lang: Language) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.nodeValue || ''
      const parent = node.parentElement
      if (parent) {
        const tag = parent.tagName.toUpperCase()
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'CODE') return
        if (parent.closest('[data-no-translate="true"]')) return
      }

      const nodeAny = node as any
      if (nodeAny.__originalText === undefined) {
        nodeAny.__originalText = text
      }

      const translated = translateText(nodeAny.__originalText, lang)
      if (node.nodeValue !== translated) {
        node.nodeValue = translated
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement
      if (el.closest('[data-no-translate="true"]')) return
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        const input = el as HTMLInputElement
        const placeholder = input.getAttribute('placeholder')
        if (placeholder) {
          const elAny = el as any
          if (elAny.__originalPlaceholder === undefined) {
            elAny.__originalPlaceholder = placeholder
          }
          const translated = translateText(elAny.__originalPlaceholder, lang)
          if (input.placeholder !== translated) {
            input.placeholder = translated
          }
        }
      }
    }
  }, [translateText])

  const translateAll = useCallback((lang: Language) => {
    const root = document.body
    if (!root) return

    const filterFn = (node: Node): number => {
      const parent = node.parentElement
      if (!parent) return FILTER_ACCEPT
      const tag = parent.tagName.toUpperCase()
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'CODE') return FILTER_REJECT
      if (parent.closest('[data-no-translate="true"]')) return FILTER_REJECT
      return FILTER_ACCEPT
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      filterFn as any
    )

    let node = walker.nextNode()
    while (node) {
      translateNode(node, lang)
      node = walker.nextNode()
    }

    const inputs = root.querySelectorAll('input, textarea')
    for (const input of inputs) {
      if (input.closest('[data-no-translate="true"]')) continue
      translateNode(input, lang)
    }
  }, [translateNode])

  const revertAll = useCallback(() => {
    const root = document.body
    if (!root) return

    const filterFn = (node: Node): number => {
      const parent = node.parentElement
      if (parent?.closest('[data-no-translate="true"]')) return FILTER_REJECT
      return FILTER_ACCEPT
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      filterFn as any
    )

    let node = walker.nextNode()
    while (node) {
      const nodeAny = node as any
      if (nodeAny.__originalText !== undefined && node.nodeValue !== nodeAny.__originalText) {
        node.nodeValue = nodeAny.__originalText
      }
      node = walker.nextNode()
    }

    const inputs = root.querySelectorAll('input, textarea')
    for (const input of inputs) {
      const inputAny = input as any
      if (inputAny.__originalPlaceholder !== undefined) {
        (input as HTMLInputElement).placeholder = inputAny.__originalPlaceholder
      }
    }
  }, [])

  const applyLanguage = useCallback((lang: Language) => {
    if (lang === 'en') {
      revertAll()
    } else {
      translateAll(lang)
    }
  }, [revertAll, translateAll])

  const scheduleRetranslate = useCallback((lang: Language) => {
    for (const timer of translateTimersRef.current) {
      clearTimeout(timer)
    }
    translateTimersRef.current = []

    const delays = [100, 300, 800, 2000]
    for (const delay of delays) {
      const timer = setTimeout(() => applyLanguage(lang), delay)
      translateTimersRef.current.push(timer)
    }
  }, [applyLanguage])

  const setLanguage = useCallback((lang: Language) => {
    localStorage.setItem('app-language', lang)
    setLanguageState(lang)
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', lang)
    }
    applyLanguage(lang)
    scheduleRetranslate(lang)
  }, [applyLanguage, scheduleRetranslate])

  useEffect(() => {
    if (!mounted) return
    const lang = language

    applyLanguage(lang)
    scheduleRetranslate(lang)

    if (observerRef.current) {
      observerRef.current.disconnect()
    }

    const observer = new MutationObserver((mutations) => {
      let needsTranslate = false
      for (const mutation of mutations) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          needsTranslate = true
          break
        }
        if (
          mutation.type === 'characterData' &&
          mutation.target.nodeValue &&
          mutation.target.nodeValue.trim()
        ) {
          const parent = (mutation.target as Node).parentElement
          if (parent?.closest('[data-no-translate="true"]')) continue
          const tag = parent?.tagName?.toUpperCase()
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'CODE') continue
          translateNode(mutation.target, lang)
        }
      }
      if (needsTranslate) {
        translateAll(lang)
      }
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    observerRef.current = observer

    return () => {
      observer.disconnect()
      observerRef.current = null
      for (const timer of translateTimersRef.current) {
        clearTimeout(timer)
      }
      translateTimersRef.current = []
    }
  }, [language, mounted, applyLanguage, scheduleRetranslate, translateAll, translateNode])

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}
