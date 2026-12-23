import {profile as p} from '../content/profile'
import {fonts} from '@portfolio/fonts'
import './globals.css'
export const metadata={title:p.name+' — '+p.role,description:p.line}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en" className={fonts}><body>{children}</body></html>
}

