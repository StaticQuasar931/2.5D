import {paint} from './render/swatches/pixels.js'

const pixels=paint()
self.postMessage(pixels,[pixels.buffer])
