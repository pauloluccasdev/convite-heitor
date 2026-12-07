import './globals.css';

export const metadata = {
  title: 'Heitor • 6 anos • Roblox',
  robots: {index: false, follow: false}
};

export default function Layout({children}) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
