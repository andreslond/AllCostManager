import type { Metadata } from 'next'

import { Inter } from 'next/font/google'

import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {

  title: 'AllCostManager',

  description: 'Dynamic costing system with full historical versioning',

}

export default function RootLayout({

  children,

}: {

  children: React.ReactNode

}) {

  return (

    <html lang="en">

      <body className="min-h-screen bg-background">        
      {children}        
      </body>
    </html>

  )

}