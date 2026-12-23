import ClientPlate from './zones/ClientPlate'
import HeroZone,{Studio,departure,press} from './zones/HeroZone'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {lazy,Suspense,useEffect,useRef,useSyncExternalStore} from 'react'
import {CatmullRomCurve3,Color,MathUtils,Vector3,type Mesh,type MeshBasicMaterial} from 'three'
import {clock,scroll} from '../../lib/scroll'

const requestColor=new Color('#FF4F1F'),successColor=new Color('#35D07F')
const FinalZones=lazy(()=>import('./zones/FinalZones'))
const nearFinal=()=>scroll.getState().station>3.9
const AttendifyZone=lazy(()=>import('./zones/AttendifyZone'))
const nearAttendify=()=>Math.abs(scroll.getState().station-4)<1.2
const VyntraZone=lazy(()=>import('./zones/VyntraZone'))
const nearVyntra=()=>Math.abs(scroll.getState().station-3)<1.2
const PrepZone=lazy(()=>import('./zones/PrepZone'))
// Load on approach from either direction, including a direct Work jump.
const nearPrep=()=>Math.abs(scroll.getState().station-2)<1.2
const stops=[0,-2,1,0,2,-1,1,0].map((y,i)=>new Vector3(i*10,y,Math.sin(i*1.7)*2))
// Keep each cable level over the slabs before it bends to the next station.
const path=new CatmullRomCurve3(stops.flatMap((p,i)=>[
 ...(i ? [p.clone().add(new Vector3(-2.45,0,0))] : []),
 i===0?new Vector3(1.47,-.54,0):i===5?p.clone().add(new Vector3(.38,.55,1.08)):p,
 ...(i<stops.length-1 ? [p.clone().add(new Vector3(2.45,i===0?-.54:0,0))] : [])
]))
const focus=new CatmullRomCurve3(stops.map(p=>p.clone().add(new Vector3(0,-.65,0))))
function trajectory(phone:boolean){
 return new CatmullRomCurve3(stops.map((p,i)=>p.clone().add(new Vector3(
  (phone?2:3.6)+Math.sin(i)*.8,phone?2:3.3,phone?4.9:6.5))))
}
const desktop=trajectory(false),mobile=trajectory(true)
function Rig({onLoss}:{onLoss:()=>void}){
 const showFinal=useSyncExternalStore(scroll.subscribe,nearFinal,()=>false)
 const showAttendify=useSyncExternalStore(scroll.subscribe,nearAttendify,()=>false)
 const showVyntra=useSyncExternalStore(scroll.subscribe,nearVyntra,()=>false)
 const showPrep=useSyncExternalStore(scroll.subscribe,nearPrep,()=>false)
 const pulse=useRef<Mesh>(null)
 const pulseMaterial=useRef<MeshBasicMaterial>(null)
 const {advance,gl}=useThree()
 const target=useRef(new Vector3())
 const pointer=useRef({x:0,y:0})
 const tilt=useRef({x:0,y:0})
 useEffect(()=>{
  if(!matchMedia('(pointer:fine)').matches)return
  function track(e:PointerEvent){
   pointer.current.x=e.clientX/innerWidth*2-1
   pointer.current.y=e.clientY/innerHeight*2-1
  }
  function reset(){pointer.current={x:0,y:0}}
  window.addEventListener('pointermove',track)
  document.addEventListener('pointerleave',reset)
  return ()=>{
   window.removeEventListener('pointermove',track)
   document.removeEventListener('pointerleave',reset)
  }
 },[])
 useEffect(()=>{
  clock.advance=advance
  gl.domElement.addEventListener('webglcontextlost',onLoss)
  return ()=>{
   delete clock.advance
   gl.domElement.removeEventListener('webglcontextlost',onLoss)
  }
 },[advance,gl,onLoss])
 useFrame(({camera,size},delta)=>{
  const station=scroll.getState().station
  // Give the report a short stationary beat within the same wheel gesture.
  const travel=station>4&&station<5 ? 4+Math.max(0,(station-4.67)/.33) : departure(station)
  // Arrive before the last blocks settle, even when scrolling in reverse.
  const cameraTravel=travel<6?travel:6+Math.min(1,(travel-6)/.76)
  const t=cameraTravel/(stops.length-1)
  const phone=size.height<innerHeight*.5
  const curve=phone?mobile:desktop
  curve.getPoint(t,camera.position)
  focus.getPoint(t,target.current)
  if(size.width<size.height*.77)camera.position.lerp(target.current,1-.77*size.height/size.width)
  camera.position.y+=(phone ? .65 : 1.4)*Math.max(0,1-travel)
  target.current.y-=(phone ? .62 : .94)*Math.max(0,1-Math.abs(travel-4)*2)
  // Frame-rate independent easing only affects pointer tilt, never scroll.
  const alpha=1-Math.exp(-7*delta)
  const amount=phone?0:Math.max(0,1-travel)
  tilt.current.x+=(pointer.current.x-tilt.current.x)*alpha
  tilt.current.y+=(pointer.current.y-tilt.current.y)*alpha
  camera.position.x+=tilt.current.x*.18*amount
  camera.position.y-=tilt.current.y*.12*amount
  const prepWeight=1-Math.min(1,Math.abs(station-2)*2)
  target.current.y+=.65*(prepWeight+Math.max(0,1-Math.abs(station-3)*2))
  const railWeight=Math.max(0,1-Math.abs(travel-6)*2)
  const glide=(.5-scroll.getState().logPosition)*railWeight*(phone ? .65 : 1.1)
  camera.position.y+=glide
  target.current.y+=glide
  camera.lookAt(target.current)
  // Let the pulse lead the camera on departure and meet it at each stop.
  const lead=.055*Math.sin(2*Math.PI*travel)/(stops.length-1)
  if(pulse.current){
   pulseMaterial.current?.color.lerpColors(requestColor,successColor,MathUtils.smoothstep(station,6.5,6.84))
   const pulseMesh=pulse.current
   path.getPoint(travel/(stops.length-1)+lead,pulseMesh.position)
   if(station<.23){
    const f=Math.max(0,(station-.13)/.10)
    pulseMesh.position.set(-.86+2.33*f,.005-.19*press(station)-.355*f**10+.38*Math.sin(Math.PI*f),-.38+.38*f)
   }
   pulseMesh.scale.setScalar(.68+.32*Math.min(1,station*3))
  }
 })
 return <>
  <Studio/>
  <HeroZone/>
  {showPrep&&<Suspense fallback={null}><PrepZone point={stops[2]}/></Suspense>}
  {showVyntra&&<Suspense fallback={null}><VyntraZone point={stops[3]}/></Suspense>}
  {showAttendify&&<Suspense fallback={null}><AttendifyZone point={stops[4]}/></Suspense>}
  {showFinal&&<Suspense fallback={null}><FinalZones stops={stops}/></Suspense>}
  <ClientPlate point={stops[1]}/>
  <mesh><tubeGeometry args={[path,240,.014,6,false]}/><meshBasicMaterial color="#101316"/></mesh>
  <mesh ref={pulse}><sphereGeometry args={[.155,24,16]}/><meshBasicMaterial ref={pulseMaterial} toneMapped={false}/></mesh>
 </>
}
export default function Scene({onLoss}:{onLoss:()=>void}){
 return <Canvas frameloop="never" dpr={[1,1.5]} camera={{fov:38,near:.1,far:22}} flat>
  <Rig onLoss={onLoss}/>
 </Canvas>
}

