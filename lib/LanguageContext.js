'use client'
import { createContext, useContext, useState, useEffect } from 'react'
import { translations } from './i18n'

const LanguageContext = createContext()

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('id')

  // Simpan pilihan bahasa di localStorage
  useEffect(() => {
    const saved = localStorage.getItem('inkdrop-lang')
    if (saved) setLang(saved)
  }, [])

  const switchLang = (newLang) => {
    setLang(newLang)
    localStorage.setItem('inkdrop-lang', newLang)
  }

  const t = (key) => translations[lang]?.[key] || key

  return (
    <LanguageContext.Provider value={{ lang, switchLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}