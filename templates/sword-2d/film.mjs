// How it looks. Places: redLake, rainLake, dayLake, morningLake, town. Rules: docs/swords.md
import {renderSwords} from '../../engine/2d/swords.mjs'
import {story,CUT} from './story.mjs'
export async function create(ctx){
  return renderSwords(ctx,story,{place:'redLake',mood:(f,c)=>f.id==='Oro'?(c>CUT?'fear':'angry'):c>CUT+1?'cold':'angry'})
}
