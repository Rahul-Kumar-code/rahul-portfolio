import {createStore} from 'zustand/vanilla'

export const scroll = createStore(() => ({progress:0, station:0, logPosition:0, layer:-1}))
export const clock: {advance?: (time:number)=>void} = {}

// The last viewport of each section carries the camera into the next stop.
// Extra space before that transition is a reading hold.
export function stationAt(y:number, tops:number[], height:number){
  for(let i=1;i<tops.length;i++){
    if(y<tops[i]){
      const t=Math.max(0,1-(tops[i]-y)/height)
      return i-1+t*t*(3-2*t)
    }
  }
  return tops.length-1
}
