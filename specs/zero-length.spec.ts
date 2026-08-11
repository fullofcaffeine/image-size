import * as assert from 'node:assert'
import { describe, it } from 'node:test'
import { HEIF } from '../lib/types/heif'
import { ICNS } from '../lib/types/icns'
import { JXL } from '../lib/types/jxl'

function writeText(input: Uint8Array, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) {
    input[offset + index] = value.charCodeAt(index)
  }
}

function writeUInt32(input: Uint8Array, offset: number, value: number) {
  new DataView(input.buffer).setUint32(offset, value, false)
}

describe('zero-length parser boundaries', () => {
  it('rejects an ICNS entry that cannot advance', () => {
    const input = new Uint8Array(16)
    writeText(input, 0, 'icns')
    writeUInt32(input, 4, input.length)
    writeText(input, 8, 'ic07')
    writeUInt32(input, 12, 0)

    assert.throws(() => ICNS.calculate(input), /Invalid ICNS entry length/)
  })

  it('terminates on a zero-sized JXL partial-stream box', () => {
    const input = new Uint8Array(12)
    writeText(input, 4, 'jxlp')

    assert.throws(() => JXL.calculate(input))
  })

  it('treats a zero-sized HEIF image-property box as extending to EOF', () => {
    const input = new Uint8Array(48)
    writeUInt32(input, 0, 48)
    writeText(input, 4, 'meta')
    writeText(input, 8, 'heic')
    writeUInt32(input, 12, 36)
    writeText(input, 16, 'iprp')
    writeUInt32(input, 20, 28)
    writeText(input, 24, 'ipco')
    writeText(input, 32, 'ispe')
    writeUInt32(input, 40, 16)
    writeUInt32(input, 44, 32)

    assert.deepEqual(HEIF.calculate(input), {
      height: 32,
      type: 'heic',
      width: 16,
    })
  })
})
