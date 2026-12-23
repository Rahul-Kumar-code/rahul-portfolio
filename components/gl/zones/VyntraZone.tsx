import {useEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {CanvasTexture,Group,MathUtils,Mesh,SRGBColorSpace,Vector3} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {scroll} from '../../../lib/scroll'
import {profile} from '../../../content/profile'

// Original line drawings keep the listings legible without sample prices or inventory.
const icons=[
 'M14 31H33L39 21H61L67 31H86V79H14Z M66 55A16 16 0 1 1 34 55A16 16 0 1 1 66 55M74 41H76',
 'M17 58V49A33 33 0 0 1 83 49V58 M17 53H32V81H22Q17 81 17 76Z M83 53H68V81H78Q83 81 83 76Z',
 'M32 28Q19 28 15 46L10 68Q9 84 23 76L36 63H64L77 76Q91 84 90 68L85 46Q81 28 68 28Z M24 46H42M33 37V55 M67 50H68M76 41H77',
 'M10 80L50 19L90 80Z M33 80L50 52L67 80 M42 9L50 19L58 9',
 'M18 21H68V50H18Z M68 29H79V42H68 M79 35H92 M32 50L26 76H46L52 50M22 76H50V85H22Z M29 32H45',
 'M84 50A34 34 0 1 1 16 50A34 34 0 1 1 84 50 M50 16V84M16 50H84M27 26Q53 50 27 74M73 26Q47 50 73 74'
]
function texture(label:string,icon?:string){
 const canvas=document.createElement('canvas')
 canvas.width=512
 canvas.height=icon?512:112
 const ctx=canvas.getContext('2d')!
 if(icon){
  ctx.save()
  ctx.translate(65,0)
  ctx.scale(3.8,3.8)
  ctx.strokeStyle='#101316'
  ctx.lineWidth=5
  ctx.lineJoin='round'
  ctx.lineCap='round'
  ctx.stroke(new Path2D(icon))
  ctx.restore()
  ctx.fillStyle='#4A535A'
  ctx.fillRect(37,398,325,13)
  ctx.fillRect(37,446,196,12)
  ctx.strokeStyle='#101316'
  ctx.lineWidth=10
  ctx.stroke(new Path2D('M407 406H478M442 371V441'))
 }else{
  ctx.fillStyle='#101316'
  ctx.fillRect(0,0,512,112)
  ctx.font='bold 52px monospace'
  ctx.textAlign='center'
  ctx.fillStyle='#F4F5F3'
  ctx.fillText(label,256,74)
 }
 const map=new CanvasTexture(canvas)
 map.colorSpace=SRGBColorSpace
 return map
}

export default function VyntraZone({point}:{point:Vector3}){
 const root=useRef<Group>(null),grid=useRef<Group>(null),gate=useRef<Group>(null)
 const check=useRef<Mesh>(null),granted=useRef<Mesh>(null)
 const phone=useThree(s=>s.size.height<window.innerHeight*.5)
 const assets=useMemo(()=>({
  tile:new RoundedBoxGeometry(1.02,1.12,.17,4,.065),
  tray:new RoundedBoxGeometry(3.62,1.34,.12,4,.055),
  faces:icons.map(icon=>texture('',icon)),
  check:texture(profile.vyntra.gate),granted:texture(profile.vyntra.access)
 }),[])
 useEffect(()=>()=>{assets.tile.dispose();assets.tray.dispose();assets.faces.forEach(t=>t.dispose());assets.check.dispose();assets.granted.dispose()},[assets])
 useFrame(()=>{
  if(!root.current||!grid.current||!gate.current||!check.current||!granted.current)return
  const phase=scroll.getState().station-3
  const d=Math.abs(phase)
  root.current.visible=d<.8
  if(!root.current.visible)return
  grid.current.children.forEach((tile,i)=>{
   const col=i%3-1,side=i<3?1:-1
   const order=phase<0?i:5-i
   const free=MathUtils.smoothstep(d,.012+order*.028,.30+order*.042)
   tile.position.set(col*1.16*(1+free*.45),side*(1.18+free*.93),free*.92)
   tile.rotation.x=side*free*.93
   tile.scale.setScalar(1-free*.86)
  })
  // The pulse crosses the portal just before station 3. Scrub the latch both ways.
  const open=MathUtils.smoothstep(phase,-.20,-.075)*(1-MathUtils.smoothstep(phase,-.028,.075))
  gate.current.children.forEach((bar,i)=>{bar.position.y=(i===0?1:-1)*(.105+.21*open)})
  check.current.visible=phase<-.07
  granted.current.visible=!check.current.visible
 })
 const scale=phone?.76:1
 return <group position={point} ref={root}>
  <group rotation-y={.33} scale={scale}>
   <group rotation-x={-.46}>
    {[-1,1].map(side=><mesh key={side} geometry={assets.tray} position={[0,side*1.18,-.16]}>
     <meshStandardMaterial color="#4A535A" roughness={.67}/>
    </mesh>)}
    <group ref={grid}>
     {assets.faces.map((map,i)=><group key={icons[i]}>
      <mesh geometry={assets.tile}><meshStandardMaterial color="#F4F5F3" roughness={.65}/></mesh>
      <mesh position-z={.087}>
       <planeGeometry args={[.95,1.02]}/>
       <meshBasicMaterial transparent map={map} depthWrite={false}/>
      </mesh>
     </group>)}
    </group>
    {[assets.check,assets.granted].map((map,i)=><mesh key={i} ref={i?granted:check} position={[1.05,.13,.05]}>
     <planeGeometry args={[1.2,.263]}/><meshBasicMaterial map={map}/>
    </mesh>)}
   </group>
  </group>
  <group position-x={-.76*scale} rotation-y={Math.PI/2} scale={scale}>
   <mesh><torusGeometry args={[.34,.059,10,48]}/><meshStandardMaterial color="#101316"/></mesh>
   <mesh><torusGeometry args={[.26,.018,8,48]}/><meshStandardMaterial color="#4A535A"/></mesh>
   <group ref={gate}>
    {[0,1].map(i=><mesh key={i}><boxGeometry args={[.42,.17,.06]}/><meshStandardMaterial color="#4A535A"/></mesh>)}
   </group>
  </group>
 </group>
}
