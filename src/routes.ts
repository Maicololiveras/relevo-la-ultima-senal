const key=(mode:string)=>`relevo.routes.${mode}`

export function available(id:number,unlocked:number):boolean {
  return Number.isInteger(unlocked) && unlocked>=1 && unlocked<=10 &&
    Number.isInteger(id) && id>=1 && id<=2*unlocked
}

function readRoutes(storage:Storage,mode:string):number[] | undefined {
  let raw
  try { raw=storage.getItem(key(mode)) }
  catch { return undefined } // Never replace a save we couldn't read.
  if(!raw) return []
  try {
    const ids=JSON.parse(raw)
    if(Array.isArray(ids)) return [...new Set(ids.filter(id=>available(id,10)))]
  } catch { /* Malformed local data. */ }
  return []
}

export function completed(storage:Storage,mode:string):number[] {
  return readRoutes(storage,mode) ?? []
}

export function complete(storage:Storage,mode:string,id:number,unlocked:number):number[] {
  const ids=readRoutes(storage,mode)
  if(!ids) return []
  if(!available(id,unlocked) || ids.includes(id)) return ids
  ids.push(id)
  try { storage.setItem(key(mode),JSON.stringify(ids)) }
  catch { /* The caller can still display the clear for this session. */ }
  return ids
}
