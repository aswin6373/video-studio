import {renderStory} from '../../engine/2d/index.mjs'
import {story,TREE} from './story.mjs'
export async function create(ctx){
  return renderStory(ctx,story,{world:{theme:'sunset',tree:TREE},petals:34,mood:(f,c)=>c>4.4?'happy':'calm'})
}
