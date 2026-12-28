import {renderStory} from '../../engine/2d/index.mjs'
import {story} from './story.mjs'
export async function create(ctx){
  return renderStory(ctx,story,{world:{theme:'redHill',tree:-560},petals:70})
}
