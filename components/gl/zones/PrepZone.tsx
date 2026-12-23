import {useEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {CanvasTexture,Group,MathUtils,SRGBColorSpace,Vector3} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {scroll} from '../../../lib/scroll'
import {profile} from '../../../content/profile'

function paint(kind:'question'|'answer'|'halo'){
 const canvas=document.createElement('canvas')
 canvas.width=768
 canvas.height=kind==='halo'?768:240
 const ctx=canvas.getContext('2d')!
 if(kind==='halo'){
  const glow=ctx.createRadialGradient(384,384,30,384,384,380)
  glow.addColorStop(0,'#FF4F1FCC')
  glow.addColorStop(.4,'#FF4F1F40')
  glow.addColorStop(1,'#FF4F1F00')
  ctx.fillStyle=glow
  ctx.fillRect(0,0,768,768)
 }else{
  const q=kind==='question'
  ctx.fillStyle='#101316'
  ctx.font='bold 175px Arial'
  ctx.fillText(q?'?':'✓',26,182)
  ctx.font='32px monospace'
  ctx.fillText(profile.prep[kind],208,76)
  ctx.fillRect(209,115,477,9)
  ctx.fillStyle='#4A535A'
  ctx.fillRect(209,152,q?314:404,8)
  if(!q)ctx.fillRect(209,189,241,8)
 }
 const texture=new CanvasTexture(canvas)
 texture.colorSpace=SRGBColorSpace
 return texture
}

export default function PrepZone({point}:{point:Vector3}){
 const assembly=useRef<Group>(null)
 const phone=useThree(state=>state.size.height<window.innerHeight*.5)
 const assets=useMemo(()=>({
  question:paint('question'), answer:paint('answer'),halo:paint('halo'),
  card:new RoundedBoxGeometry(2.75,.94,.13,4,.062)
 }),[])
 useEffect(()=>()=>Object.values(assets).forEach(asset=>asset.dispose()),[assets])
 useFrame(()=>{
  const group=assembly.current
  if(!group)return
  const distance=Math.abs(scroll.getState().station-2)
  group.visible=distance<.85
  if(!group.visible)return
  // Stagger the back plates, then assemble the question and answer faces.
  group.children.forEach((piece,i)=>{
   const side=i<3?1:-1
   const layer=i%3
   const loose=MathUtils.smoothstep(distance,.015+(2-layer)*.033,.34+(2-layer)*.085)
   piece.position.set(side*(-.28+loose*1.55+(.1*layer)),side*(1.09+.13*layer+loose*.87),-.21*layer-loose*.7)
   piece.rotation.z=side*(.035+layer*.044+loose*.55)
   piece.rotation.y=side*(.16+loose*.67)
   piece.scale.setScalar(1-loose*.88)
  })
 })
 return <group position={point} rotation={[0,.59,0]} scale={phone ? .76 : 1}>
  <group rotation-x={-.44}>
   <group ref={assembly}>
    {(['question','answer'] as const).flatMap(kind=>[0,1,2].map(layer=>
     <group key={kind+layer}>
      <mesh geometry={assets.card}>
       <meshStandardMaterial color={['#F4F5F3','#4A535A','#DDE1E4'][layer]} roughness={.65}/>
      </mesh>
      {!layer&&<mesh position-z={.067}>
       <planeGeometry args={[2.56,.8]}/>
       <meshBasicMaterial map={assets[kind]} transparent depthWrite={false}/>
      </mesh>}
     </group>
    ))}
   </group>
   <mesh><torusGeometry args={[.325,.019,8,56]}/><meshStandardMaterial color="#4A535A"/></mesh>
   <mesh><torusGeometry args={[.4,.008,8,56]}/><meshBasicMaterial color="#4A535A"/></mesh>
   <sprite scale={1.44}><spriteMaterial map={assets.halo} depthWrite={false} transparent/></sprite>
  </group>
 </group>
}
