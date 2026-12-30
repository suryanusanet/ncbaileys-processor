import { describe, expect, test } from 'bun:test'
import { mapMedia, mapQuoted, unavailableNote, unwrapMessage } from './content'

const audio = {
  audioMessage: {
    mimetype: 'audio/ogg; codecs=opus',
    fileSha256: 'abc',
    ptt: true,
    id: '1',
  },
}

describe('mapMedia', () => {
  test('pesan suara', () => {
    expect(mapMedia(audio)).toEqual({
      type: 'audio',
      audio: {
        mime_type: 'audio/ogg; codecs=opus',
        sha256: 'abc',
        id: '1',
        voice: true,
      },
    })
    expect(unavailableNote(audio)).toBeNull()
  })
  test('stiker', () => {
    expect(
      mapMedia({ stickerMessage: { mimetype: 'image/webp', id: '2' } }),
    ).toMatchObject({ type: 'sticker', sticker: { id: '2', animated: false } })
  })
  test('dokumen tanpa keterangan', () => {
    const m = mapMedia({
      documentMessage: { mimetype: 'application/pdf', id: '3', fileName: 'a.pdf' },
    })
    expect(m).toMatchObject({ document: { id: '3', filename: 'a.pdf' } })
    expect(m!.document).not.toHaveProperty('caption')
  })
  test('jenis lama tidak diambil alih', () => {
    for (const key of ['conversation', 'imageMessage', 'videoMessage']) {
      expect(mapMedia({ [key]: { id: '1' } })).toBeNull()
    }
    expect(
      mapMedia({
        documentWithCaptionMessage: { message: { documentMessage: { id: '1' } } },
      }),
    ).toBeNull()
  })
})

test('pesan sementara dibuka', () => {
  expect(unwrapMessage({ ephemeralMessage: { message: audio } })).toBe(audio)
  expect(unwrapMessage(audio)).toBe(audio)
})

test('quote', () => {
  const quote = (info: any) =>
    mapQuoted({ audioMessage: { ...audio.audioMessage, contextInfo: info } })
  expect(
    quote({ stanzaId: 'X', participant: '62811@s.whatsapp.net' }),
  ).toEqual({ from: '62811', id: 'X' })
  expect(
    quote({
      stanzaId: 'X',
      participant: '9@lid',
      participantAlt: '62811@s.whatsapp.net',
    }),
  ).toEqual({ from: '62811', id: 'X' })
  expect(quote({ stanzaId: 'X' })).toEqual({ from: '', id: 'X' })
  expect(mapQuoted(audio)).toBeNull()
})

describe('unavailableNote', () => {
  test('media gagal diunduh', () => {
    expect(unavailableNote({ audioMessage: {} })).toContain('pesan suara')
    expect(
      unavailableNote({
        documentWithCaptionMessage: {
          message: { documentMessage: { fileName: 'a.pdf', caption: 'bukti' } },
        },
      }),
    ).toBe('[Pelanggan mengirim dokumen "a.pdf" yang gagal diunduh, cek di HP]\nbukti')
  })
  test('jenis belum didukung', () => {
    expect(unavailableNote({ contactsArrayMessage: {} })).toContain(
      'beberapa kontak',
    )
  })
  test('pesan biasa dan pesan sistem diabaikan', () => {
    for (const key of [
      'conversation',
      'extendedTextMessage',
      'reactionMessage',
      'protocolMessage',
      'senderKeyDistributionMessage',
      'secretEncryptedMessage',
      'albumMessage',
      'associatedChildMessage',
      'pinInChatMessage',
    ]) {
      expect(unavailableNote({ [key]: { id: '1' } })).toBeNull()
    }
  })
})
