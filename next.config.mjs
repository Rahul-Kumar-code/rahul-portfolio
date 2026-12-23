import path from 'node:path'
const config={webpack(config,{webpack}){
 if(process.env.OFFLINE_PREVIEW) config.plugins.push(new webpack.NormalModuleReplacementPlugin(/^@portfolio\/fonts$/,path.resolve('app/offline.ts')))
 return config
}}
export default config
