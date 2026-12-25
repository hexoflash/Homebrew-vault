import './globals.css'
import Link from 'next/link'
import Script from 'next/script'
export const metadata={title:'Homebrew Vault',description:'Community homebrew and mods for PS4 and PS5'}
export default function Layout({children}){const ad=process.env.NEXT_PUBLIC_ADSENSE_CLIENT;return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap"/></head><body>
<nav className="mx-auto flex max-w-6xl flex-wrap gap-4 p-4"><Link href="/" className="mr-auto font-bold">Homebrew Vault</Link><Link href="/submit">Submit a project</Link><Link href="/admin">Admin</Link></nav>
<main className="mx-auto max-w-6xl p-4">{children}</main>
<footer className="p-8 text-center text-sm text-zinc-500">Independent community site, not affiliated with Sony. No pirated or unauthorized content.</footer>
{ad&&<Script src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ad}`} crossOrigin="anonymous"/>}</body></html>}
