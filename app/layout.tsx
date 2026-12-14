import './globals.css'
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }
export const metadata = { title: 'JM Climatização', description: 'Gestão de clientes e resultados de tráfego pago' }
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="pt-BR"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link rel="manifest" href="/manifest.webmanifest" /><link rel="apple-touch-icon" href="/apple-touch-icon.png" /><meta name="apple-mobile-web-app-capable" content="yes" /><meta name="mobile-web-app-capable" content="yes" /><meta name="apple-mobile-web-app-title" content="JM Climatização" /><meta name="theme-color" content="#ffffff" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" /></head><body>{children}</body></html>)
}
