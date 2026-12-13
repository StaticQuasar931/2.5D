import * as T from 'three'
import {size} from './swatches/brush.js'
import {surfaces} from './swatches/materials.js'
import {paint} from './swatches/pixels.js'

// Linear RGBA measures tone, warmth, relief and gloss. 128 is neutral on all plates.
export function swatches(preparedPixels) {
  const pixels = preparedPixels ?? paint()
  const map = new T.DataArrayTexture(pixels, size, size, surfaces.length)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.colorSpace = T.NoColorSpace
  map.needsUpdate = true
  return map
}
