import './globals.css'
import { ClerkProvider } from '@clerk/nextjs'
import Navbar from '@/components/Navbar'
import { LanguageProvider } from '@/lib/LanguageContext'

export const metadata = {
  title: 'Inkdrop — Review Novel & Komik',
  description: 'Review jujur novel dan komik pilihan',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <ClerkProvider>
          <LanguageProvider>
            <Navbar />
            {children}
          </LanguageProvider>
        </ClerkProvider>
      </body>
    </html>
  )
}