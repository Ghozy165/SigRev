import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata = {
  title: 'Inkdrop — Review Novel & Komik',
  description: 'Review jujur novel dan komik pilihan',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  )
}