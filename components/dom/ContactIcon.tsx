const icons = {
 linkedin: <path fillRule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1 8v9h3v-9Zm1.5-5.3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM10 10v9h3v-4.8c0-2.6 3.2-2.8 3.2 0V19H19v-5.5c0-4.4-4.4-4.6-6.1-2.4V10Z"/>,
 github: <path d="M12 1.5a10.6 10.6 0 0 0-3.35 20.66c.53.1.72-.23.72-.51v-2c-2.95.64-3.57-1.25-3.57-1.25-.48-1.22-1.18-1.55-1.18-1.55-.96-.66.08-.65.08-.65 1.06.08 1.62 1.1 1.62 1.1.95 1.62 2.48 1.15 3.09.88.09-.69.37-1.16.67-1.43-2.35-.27-4.83-1.18-4.83-5.24 0-1.16.42-2.1 1.1-2.85-.11-.27-.48-1.35.1-2.81 0 0 .89-.29 2.92 1.09a10 10 0 0 1 5.3 0c2.03-1.38 2.92-1.09 2.92-1.09.58 1.46.21 2.54.1 2.81.68.75 1.1 1.69 1.1 2.85 0 4.07-2.48 4.97-4.84 5.24.38.33.72.97.72 1.97v2.93c0 .28.19.61.73.51A10.6 10.6 0 0 0 12 1.5Z"/>,
 leetcode: <path fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" d="M15 2 5 12a3.6 3.6 0 0 0 0 5l4 4a4.6 4.6 0 0 0 6 0l2.5-2.3M9 8a4.5 4.5 0 0 1 6 0l2.5 2.3M11 14.5h10"/>,
 download: <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>
}

export default function ContactIcon({name}:{name:keyof typeof icons}){
 return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="currentColor">{icons[name]}</svg>
}
