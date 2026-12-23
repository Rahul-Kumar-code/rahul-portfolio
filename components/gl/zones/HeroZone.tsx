import {useEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import type * as THREE from 'three'
import {CanvasTexture,CatmullRomCurve3,Group,MathUtils,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {scroll} from '../../../lib/scroll'

const ink='#101316', ceramic='#F4F5F3', fog='#DDE1E4', muted='#4A535A'
const presets={
 soft:{ambient:1.32,key:1.85,x:-4,y:7,z:3,rim:1.05,shade:.3},
 side:{ambient:.72,key:3.1,x:6,y:4,z:1,rim:1.5,shade:.49},
 back:{ambient:.93,key:3.05,x:-3,y:4,z:-6,rim:.55,shade:.41}
}
type Light=keyof typeof presets
export function lighting():Light{
 const name=new URLSearchParams(location.search).get('light')
 return name==='soft'||name==='back'?name:'side'
}
export const press=(s:number)=>MathUtils.smoothstep(s,0,.23)*(1-MathUtils.smoothstep(s,.23,.52))
export const departure=(s:number)=>s<1?MathUtils.smoothstep(s,.23,1):s

function Block({dims,pos,radius,material}:{dims:[number,number,number],pos:[number,number,number],radius:number,material:MeshStandardMaterial}){
 const [w,h,d]=dims
 const geo=useMemo(()=>new RoundedBoxGeometry(w,h,d,5,radius),[w,h,d,radius])
 useEffect(()=>()=>geo.dispose(),[geo])
 return <mesh position={pos} geometry={geo} material={material}/>
}

// Baked alpha masks give soft contact edges without a shadow render pass.
function mask(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')!
 ctx.filter='blur(19px)'
 ctx.fillRect(47,47,162,162)
 return new CanvasTexture(canvas)
}
const feeds=[0,1,2,3].map(i=>new CatmullRomCurve3([
 new Vector3(-5.7-i*.21,2,-7),
 new Vector3(-3.9-i*.18,1.3,-4),
 new Vector3(-2.75-i*.155,.4,-2),
 new Vector3(-2.28-i*.115,-.48,-.92+i*.18),
 new Vector3(-2,-.54,-.55+i*.18),
 new Vector3(-1.44,-.54,-.55+i*.18)
]))

function Feeds(){
 const bundle=useRef<Group>(null)
 const start=useRef<number|null>(null)
 useFrame(({clock})=>{
  start.current??=clock.elapsedTime
  bundle.current?.children.forEach((child,i)=>{
   const g=(child as Mesh).geometry
   const f=MathUtils.smoothstep(clock.elapsedTime-start.current!-i*.055,0,1.05)
   g.setDrawRange(0,Math.floor(80*f)*48)
  })
 })
 return <group ref={bundle}>{feeds.map((curve,i)=>
  <mesh key={i}><tubeGeometry args={[curve,80,.012,8,false]}/><meshStandardMaterial color={ink}/></mesh>
 )}</group>
}

export default function HeroZone(){
 const root=useRef<Group>(null),cap=useRef<Group>(null)
 const mobile=useThree(s=>s.size.height<window.innerHeight*.5)
 const light=presets[lighting()]
 const mats=useMemo(()=>({
  shell:new MeshStandardMaterial({color:ceramic,roughness:.65}),
  socket:new MeshStandardMaterial({color:ink,roughness:.78}),
  glass:new MeshStandardMaterial({color:fog,transparent:true,opacity:mobile ? .7 : .53,roughness:.38,depthWrite:false}),
  trace:new MeshStandardMaterial({color:muted,roughness:.52}),
  shade:mask()
 }),[mobile])
 useEffect(()=>()=>Object.values(mats).forEach(m=>m.dispose()),[mats])
 useFrame(()=>{
  const s=scroll.getState().station
  if(root.current)root.current.visible=s<1.3
  if(cap.current)cap.current.position.y=-press(s)*.19
 })
 function shadow(y:number,width:number,opacity:number){
  return <mesh rotation-x={-Math.PI/2} position={[0,y,0]}>
   <planeGeometry args={[width,width*.73]}/>
   <meshBasicMaterial color={ink} map={mats.shade} transparent opacity={opacity} depthWrite={false}/>
  </mesh>
 }
 return <group ref={root}>
  <Feeds/>
  {shadow(-1.73,4.45,light.shade*.63)}
  <Block dims={[3.26,.11,2.36]} pos={[0,-1.14,0]} radius={.05} material={mats.glass}/>
  {shadow(-1.075,4.1,light.shade)}
  {[-1,1].map(side=><group key={side}>
   <Block dims={[.015,.007,1.95]} pos={[side*1.45,-1.08,0]} radius={.003} material={mats.trace}/>
   {[-1,1].map(z=><mesh key={z} position={[side*1.45,-1.074,z*.975]} rotation-x={-Math.PI/2}>
    <ringGeometry args={[.032,.049,24]}/><meshBasicMaterial color={muted}/>
   </mesh>)}
  </group>)}
  <Block dims={[2.85,.12,1.93]} pos={[0,-.705,0]} radius={.055} material={mats.trace}/>
  <Block dims={[3.08,.28,2.13]} pos={[0,-.525,0]} radius={.115} material={mats.shell}/>
  <Block dims={[2.75,.14,1.83]} pos={[0,-.362,0]} radius={.068} material={mats.socket}/>
  <mesh position={[1.54,-.54,0]} rotation-y={Math.PI/2}>
   <circleGeometry args={[.055,24]}/><meshBasicMaterial color={ink}/>
  </mesh>
  <group ref={cap}>
   <Block dims={[2.61,.39,1.69]} pos={[0,-.207,0]} radius={.148} material={mats.shell}/>
   <mesh position={[-.86,-.008,-.38]} rotation-x={-Math.PI/2}>
    <ringGeometry args={[.148,.155,48]}/><meshBasicMaterial color={muted}/>
   </mesh>
   {/* Return glyph and signal socket on the moving surface. */}
   <group position={[.45,-.011,.04]}>
    <Block dims={[.078,.012,.52]} pos={[.36,0,-.08]} radius={.006} material={mats.socket}/>
    <Block dims={[.79,.012,.078]} pos={[0,0,.14]} radius={.006} material={mats.socket}/>
    {[-1,1].map(sign=><group key={sign} position={[-.283,0,.14+sign*.117]} rotation-y={-sign*Math.PI/4}>
     <Block dims={[.354,.012,.078]} pos={[0,0,0]} radius={.006} material={mats.socket}/>
    </group>)}
   </group>
   <mesh position={[-.86,-.009,-.38]} rotation-x={-Math.PI/2}>
    <circleGeometry args={[.118,48]}/><meshBasicMaterial color={ink}/>
   </mesh>
  </group>
 </group>
}

export function Studio(){
 const key=useRef<THREE.DirectionalLight>(null)
 const fill=useRef<THREE.AmbientLight>(null)
 const rim=useRef<THREE.DirectionalLight>(null)
 const preset=presets[lighting()]
 useFrame(()=>{
  const t=MathUtils.smoothstep(scroll.getState().station,.35,1)
  if(key.current){
   key.current.position.set(preset.x,preset.y,preset.z).lerp(defaultKey,t)
   key.current.intensity=MathUtils.lerp(preset.key,2.1,t)
  }
  if(fill.current)fill.current.intensity=MathUtils.lerp(preset.ambient,1.45,t)
  if(rim.current)rim.current.intensity=preset.rim*(1-t)
 })
 return <>
  <fog attach="fog" args={[fog,10,18]}/>
  <ambientLight ref={fill}/>
  <directionalLight ref={key}/>
  <directionalLight ref={rim} position={[1,2,-5]}/>
 </>
}
const defaultKey=new Vector3(3,8,4)

