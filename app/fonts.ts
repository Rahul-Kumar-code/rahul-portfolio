import {Instrument_Sans, IBM_Plex_Mono} from 'next/font/google'
import './theme.css'
const sans=Instrument_Sans({subsets:['latin'],variable:'--instrument'})
const mono=IBM_Plex_Mono({subsets:['latin'],weight:'400',variable:'--plex'})
export const fonts=sans.variable+' '+mono.variable
