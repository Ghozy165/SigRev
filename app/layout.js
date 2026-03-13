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
    <ClerkProvider
      appearance={{
        variables: {
          zIndices: {
            popover: 9999,
            modal: 9999,
          }
        }
      }}
    >
      <html lang="id">
        <body>
          <LanguageProvider>
            <Navbar />
            {children}
          </LanguageProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}