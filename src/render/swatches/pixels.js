import {size, pigments, brushes} from './brush.js'
import {surfaces} from './materials.js'

export function paint(){
  const stride = size * size * 4
  const pixels = new Uint8Array(stride * surfaces.length)
  const fields = pigments()
  surfaces.forEach((draw, layer) => {
    const page = new Uint8ClampedArray(pixels.buffer, layer * stride, stride)
    draw(brushes(page, fields, layer))
  })
  return pixels
}
