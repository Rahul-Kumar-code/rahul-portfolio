import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useEffect,useRef} from 'react'
import {CatmullRomCurve3,Vector3,type Mesh} from 'three'
import {clock,scroll} from '../../lib/scroll'

const stops=[0,-2,1,0,2,-1,1,0].map((y,i)=>new Vector3(i*10,y,Math.sin(i*1.7)*2))
// Keep each cable level over the slabs before it bends to the next station.
const path=new CatmullRomCurve3(stops.flatMap((p,i)=>[
 ...(i ? [p.clone().add(new Vector3(-2.45,0,0))] : []),
 p,
 ...(i<stops.length-1 ? [p.clone().add(new Vector3(2.45,0,0))] : [])
]))
const focus=new CatmullRomCurve3(stops.map(p=>p.clone().add(new Vector3(0,-.65,0))))
function trajectory(phone:boolean){
 return new CatmullRomCurve3(stops.map((p,i)=>p.clone().add(new Vector3(
  (phone?2:3.6)+Math.sin(i)*.8,phone?2:3.3,phone?4.9:6.5))))
}
const desktop=trajectory(false),mobile=trajectory(true)
function Rig({onLoss}:{onLoss:()=>void}){
 const pulse=useRef<Mesh>(null)
 const {advance,gl}=useThree()
 const target=useRef(new Vector3())
 useEffect(()=>{
  clock.advance=advance
  gl.domElement.addEventListener('webglcontextlost',onLoss)
  return ()=>{
   delete clock.advance
   gl.domElement.removeEventListener('webglcontextlost',onLoss)
  }
 },[advance,gl,onLoss])
 useFrame(({camera,size})=>{
  const t=scroll.getState().station/(stops.length-1)
  const phone=size.height<innerHeight*.5
  const curve=phone?mobile:desktop
  curve.getPoint(t,camera.position)
  focus.getPoint(t,target.current)
  if(size.width<size.height*.77)camera.position.lerp(target.current,1-.77*size.height/size.width)
  camera.lookAt(target.current)
  // Let the pulse lead the camera on departure and meet it at each stop.
  const lead=.055*Math.sin(2*Math.PI*scroll.getState().station)/(stops.length-1)
  if(pulse.current)path.getPoint(t+lead,pulse.current.position)
 })
 return <>
  <ambientLight intensity={1.45}/>
  <directionalLight position={[3,8,4]} intensity={2.1}/>
  {stops.map((point,i)=><group position={point} key={i}>
   {[0,1,2].map(layer=><mesh key={layer} position={[0,-.4-layer*.48,0]} rotation-y={i*.3+layer*.06}>
    <boxGeometry args={[3.15-layer*.22,.18,2.15]}/>
    <meshStandardMaterial color={layer===1?'#4A535A':'#F4F5F3'}/>
   </mesh>)}
  </group>)}
  <mesh><tubeGeometry args={[path,240,.014,6,false]}/><meshBasicMaterial color="#101316"/></mesh>
  <mesh ref={pulse}><sphereGeometry args={[.155,24,16]}/><meshBasicMaterial color="#FF4F1F" toneMapped={false}/></mesh>
 </>
}
export default function Scene({onLoss}:{onLoss:()=>void}){
 return <Canvas frameloop="never" dpr={[1,1.5]} camera={{fov:38,near:.1,far:22}} flat>
  <Rig onLoss={onLoss}/>
 </Canvas>
}
