import {useEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {CanvasTexture,Group,InstancedMesh,MathUtils,MeshBasicMaterial,Object3D,SRGBColorSpace,Vector3} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {scroll} from '../../../lib/scroll'
import {profile} from '../../../content/profile'

const ink='#101316', muted='#4A535A', white='#F4F5F3'
const cells=Array.from({length:28},(_,i)=>({
 x:(i%7-3)*.425,y:.39-Math.floor(i/7)*.411,
 marked:(i%7<5 && i!==9 && i!==17)
}))

function printFace(kind:'week'|'report'|'tick'){
 const canvas=document.createElement('canvas')
 canvas.width=kind==='tick'?128:1024
 canvas.height=kind==='tick'?128:768
 const c=canvas.getContext('2d')!
 c.fillStyle=ink
 c.strokeStyle=muted
 c.textAlign='center'
 if(kind==='tick'){
  c.strokeStyle=white
  c.lineWidth=14
  c.lineCap='round'
  c.lineJoin='round'
  c.stroke(new Path2D('M27 66 L53 91 L101 36'))
 }else if(kind==='week'){
  c.font='bold 50px monospace'
  Array.from(profile.attendify.days).forEach((day,i)=>c.fillText(day,512+(i-3)*136,126))
  c.fillRect(40,165,944,3)
  for(const {x,y} of cells){
   c.beginPath()
   c.arc(512+x*320,384-y*320,48,0,Math.PI*2)
   c.lineWidth=3
   c.stroke()
  }
 }else{
  c.textAlign='left'
  c.font='bold 63px monospace'
  c.fillText(profile.attendify.report,52,115)
  c.fillRect(52,155,920,6)
  for(let i=0;i<4;i++){
   const y=215+i*108
   c.strokeStyle=muted
   c.lineWidth=3
   c.strokeRect(58,y,54,54)
   c.fillRect(160,y+8,385,11)
   c.fillRect(160,y+38,265,7)
   c.fillRect(795,y+20,166,10)
   c.strokeStyle=ink
   c.lineWidth=7
   c.stroke(new Path2D('M68 '+(y+26)+' l12 13 24 -28'))
  }
  c.fillRect(52,654,920,3)
  c.font='bold 38px monospace'
  c.fillText(profile.attendify.export,706,718)
 }
 const map=new CanvasTexture(canvas)
 map.colorSpace=SRGBColorSpace
 return map
}

export default function AttendifyZone({point}:{point:Vector3}){
 const root=useRef<Group>(null),rings=useRef<Group>(null)
 const pegs=useRef<InstancedMesh>(null),ticks=useRef<InstancedMesh>(null)
 const grid=useRef<MeshBasicMaterial>(null),sheet=useRef<MeshBasicMaterial>(null)
 const phone=useThree(s=>s.size.height<window.innerHeight*.5)
 const assets=useMemo(()=>({
  plate:new RoundedBoxGeometry(3.36,2.56,.135,5,.065),
  week:printFace('week'),report:printFace('report'),tick:printFace('tick')
 }),[])
 const transform=useRef(new Object3D())
 useEffect(()=>()=>Object.values(assets).forEach(v=>v.dispose()),[assets])
 const last=useRef<number|null>(null)
 useFrame(()=>{
  if(!root.current||!rings.current||!pegs.current||!ticks.current||!grid.current||!sheet.current)return
  const phase=scroll.getState().station-4
  root.current.visible=phase>-.85&&phase<1
  if(!root.current.visible||last.current===phase)return
  last.current=phase
  const flat=MathUtils.smoothstep(phase,0,.19)
  const report=MathUtils.smoothstep(phase,.12,.26)
  root.current.rotation.x=-.85+.37*report
  rings.current.scale.setScalar(1-.999*flat)
  grid.current.opacity=1-report
  sheet.current.opacity=report
  // Reuse two instance buffers for all the raised buttons and printed ticks.
  const stamp=transform.current
  let count=0
  for(const [i,cell] of cells.entries()){
   if(!cell.marked)continue
   const start=-.45+i*.012
   const rise=MathUtils.smoothstep(phase,start,start+.15)
   const height=.012+.24*rise*(1-flat)
   const radius=.139*(1-report)
   stamp.rotation.x=Math.PI/2
   stamp.position.set(cell.x,cell.y,.074+height/2)
   stamp.scale.set(radius,height,radius)
   stamp.updateMatrix()
   pegs.current.setMatrixAt(count,stamp.matrix)
   stamp.rotation.x=0
   stamp.position.z=.078+height
   stamp.scale.setScalar(2*radius*rise)
   stamp.updateMatrix()
   ticks.current.setMatrixAt(count++,stamp.matrix)
  }
  pegs.current.count=ticks.current.count=count
  pegs.current.instanceMatrix.needsUpdate=true
  ticks.current.instanceMatrix.needsUpdate=true
 })
 return <group position={point} rotation-y={.23} scale={phone ? .79 : 1}>
  <group ref={root} position-y={-1.57}>
   <mesh geometry={assets.plate} position={[0,-.05,-.155]}><meshStandardMaterial color={muted}/></mesh>
   <mesh geometry={assets.plate}><meshStandardMaterial color={white} roughness={.71}/></mesh>
   <group ref={rings} position-y={1.2}>
    {[-1.05,-.35,.35,1.05].map(x=><mesh key={x} position-x={x} rotation-y={Math.PI/2}>
     <torusGeometry args={[.186,.045,10,32]}/><meshStandardMaterial color={ink}/>
    </mesh>)}
   </group>
   <mesh position-z={.07}><planeGeometry args={[3.2,2.4]}/><meshBasicMaterial ref={grid} transparent depthWrite={false} map={assets.week}/></mesh>
   <mesh position-z={.073}><planeGeometry args={[3.2,2.4]}/><meshBasicMaterial ref={sheet} transparent depthWrite={false} map={assets.report}/></mesh>
   <instancedMesh ref={pegs} args={[undefined,undefined,cells.length]} frustumCulled={false}>
    <cylinderGeometry args={[1,1,1,24]}/><meshStandardMaterial color={muted}/>
   </instancedMesh>
   <instancedMesh ref={ticks} args={[undefined,undefined,cells.length]} frustumCulled={false}>
    <planeGeometry/><meshBasicMaterial map={assets.tick} transparent depthWrite={false}/>
   </instancedMesh>
  </group>
 </group>
}
