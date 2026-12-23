import {useEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {CanvasTexture,Group,InstancedMesh,MathUtils,Mesh,MeshStandardMaterial,Object3D,SRGBColorSpace,Vector3} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {profile} from '../../../content/profile'
import {scroll} from '../../../lib/scroll'

function label(text:string){
 const canvas=document.createElement('canvas')
 canvas.width=768
 canvas.height=96
 const ctx=canvas.getContext('2d')!
 ctx.fillStyle='#101316'
 ctx.font='bold 60px monospace'
 ctx.textAlign='center'
 ctx.fillText(text,384,70)
 const texture=new CanvasTexture(canvas)
 texture.colorSpace=SRGBColorSpace
 return texture
}

function Layers(){
 const group=useRef<Group>(null)
 const block=useMemo(()=>new RoundedBoxGeometry(2.98,.39,1.18,4,.055),[])
 const labels=useMemo(()=>profile.skills.map(([name])=>label(name.toUpperCase())),[])
 useEffect(()=>()=>{block.dispose();labels.forEach(t=>t.dispose())},[block,labels])
 useFrame(()=>{
  if(!group.current)return
  const {station,layer}=scroll.getState()
  const distance=Math.abs(station-5)
  group.current.visible=distance<.86
  if(!group.current.visible)return
  group.current.children.forEach((piece,i)=>{
   const spread=1-MathUtils.smoothstep(distance,.015+i*.012,.36+i*.04)
   const active=layer===i
   piece.position.set((i-2)*spread*.06,(2-i)*(.425+.41*spread)-.78,active?.37:0)
   const base=piece.children[0] as Mesh<RoundedBoxGeometry,MeshStandardMaterial>
   base.material.color.set(layer<0||active?'#F4F5F3':'#DDE1E4')
   piece.children[2].visible=active
  })
 })
 return <group ref={group} rotation-y={.22}>
  {labels.map((map,i)=><group key={i}>
   <mesh geometry={block}><meshStandardMaterial roughness={.7}/></mesh>
   <mesh position={[0,0,.594]}><planeGeometry args={[2.46,.308]}/><meshBasicMaterial map={map} transparent depthWrite={false}/></mesh>
   <mesh position={[-1.34,0,.596]}><circleGeometry args={[.056,20]}/><meshBasicMaterial color="#A8320A"/></mesh>
  </group>)}
 </group>
}

function Rail(){
 const group=useRef<Group>(null)
 const dates=useMemo(()=>profile.log.slice(0,4).map(([date])=>label(date)),[])
 useEffect(()=>()=>dates.forEach(t=>t.dispose()),[dates])
 useFrame(()=>{
  if(!group.current)return
  const {station}=scroll.getState()
  group.current.visible=Math.abs(station-6)<.88
  group.current.position.y=-1.03
 })
 return <group ref={group} rotation-y={.46}>
  <mesh position-x={-1.19}><cylinderGeometry args={[.02,.02,4.25,12]}/><meshStandardMaterial color="#101316"/></mesh>
  {dates.map((map,i)=><group key={i} position-y={1.52-i*1.02}>
   <mesh position-x={-1.19}><sphereGeometry args={[.092,16,12]}/><meshStandardMaterial color="#101316"/></mesh>
   <mesh position-x={.18}><boxGeometry args={[2.52,.56,.12]}/><meshStandardMaterial color="#F4F5F3"/></mesh>
   <mesh position={[.18,0,.064]}><planeGeometry args={[2.36,.295]}/><meshBasicMaterial map={map} transparent depthWrite={false}/></mesh>
  </group>)}
 </group>
}

// Seven rows per glyph, five bits per row. The pulse sits inside the middle zero.
const glyphs:Record<string,number[]>={
 '2':[14,17,1,2,4,8,31],'0':[14,17,17,17,17,17,14],
 O:[14,17,17,17,17,17,14],K:[17,18,20,24,20,18,17]
}
const pixels=profile.ok.split(' ').flatMap((word,line)=>Array.from(word).flatMap((letter,column)=>
 glyphs[letter].flatMap((mask,row)=>Array.from({length:5},(_,i)=>i).filter(i=>mask&(16>>i)).map(i=>({
  x:((column-(word.length-1)/2)*6+i-2)*.202,y:(3-row-line*8)*.202
 })))))
function Response(){
 const group=useRef<Group>(null)
 const blocks=useRef<InstancedMesh>(null),sparks=useRef<InstancedMesh>(null)
 const stamp=useRef(new Object3D())
 const previous=useRef(-1)
 useFrame(({camera})=>{
  if(!group.current||!blocks.current||!sparks.current)return
  const s=scroll.getState().station
  group.current.visible=s>6.3
  if(!group.current.visible)return
  group.current.quaternion.copy(camera.quaternion)
  if(previous.current===s)return
  previous.current=s
  const dummy=stamp.current
  pixels.forEach(({x,y},i)=>{
   const free=1-MathUtils.smoothstep(s,6.41+(i%8)*.034,6.86+(i%8)*.019)
   const a=i*2.39996
   dummy.position.set(x+free*(3*Math.cos(a)-2),y+free*3*Math.sin(a),free*Math.sin(7*a)*2)
   dummy.rotation.set(free*a*.08,free*3,free*4)
   dummy.scale.setScalar(.17*(1-.9*free))
   dummy.updateMatrix()
   blocks.current!.setMatrixAt(i,dummy.matrix)
   dummy.position.set(x+free*4*Math.sin(a),y+free*5*Math.cos(a),free*Math.cos(8*a))
   dummy.scale.setScalar(.04*free)
   dummy.updateMatrix()
   sparks.current!.setMatrixAt(i,dummy.matrix)
  })
  blocks.current.instanceMatrix.needsUpdate=true
  sparks.current.instanceMatrix.needsUpdate=true
 })
 return <group ref={group}>
  <instancedMesh ref={blocks} args={[undefined,undefined,pixels.length]} frustumCulled={false}>
   <boxGeometry/><meshStandardMaterial color="#F4F5F3" roughness={.66}/>
  </instancedMesh>
  <instancedMesh ref={sparks} args={[undefined,undefined,pixels.length]} frustumCulled={false}>
   <sphereGeometry args={[1,6,4]}/><meshBasicMaterial color="#DDE1E4"/>
  </instancedMesh>
 </group>
}

export default function FinalZones({stops}:{stops:Vector3[]}){
 const phone=useThree(state=>state.size.height<window.innerHeight*.5)
 return <>
  <group position={stops[5]} scale={phone ? .72 : 1}><Layers/></group>
  <group position={stops[6]} scale={phone ? .67 : 1}><Rail/></group>
  <group position={stops[7]} scale={phone ? .82 : 1}><Response/></group>
 </>
}
