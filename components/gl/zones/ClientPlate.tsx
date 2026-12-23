import {useEffect,useMemo} from 'react'
import {useThree} from '@react-three/fiber'
import type {Vector3} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export default function ClientPlate({point}:{point:Vector3}){
 const phone=useThree(state=>state.size.height<window.innerHeight*.5)
 const plate=useMemo(()=>new RoundedBoxGeometry(3.48,2.42,.13,4,.065),[])
 useEffect(()=>()=>plate.dispose(),[plate])
 // Keep the cable in front of the client surface and the pulse between the brackets.
 return <group position={point} scale={phone ? .83 : 1} rotation={[-.32,.32,0,'YXZ']}>
  <group position={[0,-.32,-.45]}>
   {['#4A535A','#DDE1E4','#F4F5F3'].map((color,i)=>
    <mesh key={color} geometry={plate} position={[0,(i-2)*.13,(i-2)*.25]}>
     <meshStandardMaterial color={color} roughness={.58}/>
    </mesh>)}
   <mesh position={[0,.78,.071]}><boxGeometry args={[3.42,.014,.01]}/><meshBasicMaterial color="#4A535A"/></mesh>
   {[0,1,2].map(i=><mesh key={i} position={[-1.48+i*.18,.97,.073]}>
    <circleGeometry args={[.046,20]}/><meshBasicMaterial color="#101316"/>
   </mesh>)}
   <mesh position={[.46,.97,.074]}><boxGeometry args={[2.06,.074,.012]}/><meshBasicMaterial color="#DDE1E4"/></mesh>
   {[-1,1].map(side=><group key={side} position-x={side*.59}>
    {[-1,1].map(sign=><mesh key={sign} position={[0,.21+sign*.16,.09]} rotation-z={-sign*side*.72}>
     <boxGeometry args={[.51,.075,.05]}/><meshStandardMaterial color="#101316"/>
    </mesh>)}
   </group>)}
   {[1.64,1.08].map((w,i)=><mesh key={w} position={[0,-.55-i*.21,.078]}>
    <boxGeometry args={[w,.047,.02]}/><meshBasicMaterial color="#4A535A"/>
   </mesh>)}
  </group>
 </group>
}
