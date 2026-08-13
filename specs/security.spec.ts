import { expect } from 'chai'
import { imageSize } from '../lib'
import { HEIF } from '../lib/types/heif'
import { ICNS } from '../lib/types/icns'
import { JXL } from '../lib/types/jxl'
import { findBox } from '../lib/types/utils'

function writeText(input: Uint8Array, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) {
    input[offset + index] = value.charCodeAt(index)
  }
}

function writeUInt32(input: Uint8Array, offset: number, value: number) {
  new DataView(input.buffer).setUint32(offset, value, false)
}

describe('GameCarry security maintenance', () => {
  it('preserves the v1 file-path API used by Metro', () => {
    expect(imageSize('specs/images/valid/png/sample.png')).to.include({
      height: 456,
      type: 'png',
      width: 123,
    })
  })

  it('rejects an ICNS entry that cannot advance', () => {
    const input = new Uint8Array(16)
    writeText(input, 0, 'icns')
    writeUInt32(input, 4, input.length)
    writeText(input, 8, 'ic07')
    writeUInt32(input, 12, 0)

    expect(() => ICNS.calculate(input)).to.throw(
      TypeError,
      'Invalid ICNS entry length',
    )
  })

  it('normalizes a zero box size to the remaining input', () => {
    const input = new Uint8Array([0, 0, 0, 0, 116, 101, 115, 116])

    expect(findBox(input, 'test', 0)).to.deep.equal({
      name: 'test',
      offset: 0,
      size: 8,
    })
  })

  it('terminates on a zero-sized JXL partial-stream box', () => {
    const input = new Uint8Array(12)
    writeText(input, 4, 'jxlp')

    expect(() => JXL.calculate(input)).to.throw()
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

    expect(HEIF.calculate(input)).to.deep.equal({
      height: 32,
      type: 'heic',
      width: 16,
    })
  })
})
