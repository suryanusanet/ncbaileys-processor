// Pemetaan isi pesan Baileys yang tidak ditangani langsung di main.ts (BIS-369).

const MEDIA_LABELS: Record<string, string> = {
  imageMessage: 'gambar',
  videoMessage: 'video',
  audioMessage: 'pesan suara',
  stickerMessage: 'stiker',
  documentMessage: 'dokumen',
}

// Jenis kiriman pelanggan yang belum bisa ditampilkan. Sengaja daftar yang dikenal, bukan "semua
// yang tersisa": pesan sistem (reaksi, sinkron kunci, album, salinan HD, dst.) tidak boleh
// memunculkan chat baru atau memicu bot.
const UNSUPPORTED_LABELS: Record<string, string> = {
  placeholderMessage: 'pesan yang hanya bisa dibuka di HP',
  viewOnceMessage: 'pesan sekali lihat',
  viewOnceMessageV2: 'pesan sekali lihat',
  viewOnceMessageV2Extension: 'pesan suara sekali lihat',
  ptvMessage: 'pesan video singkat',
  contactsArrayMessage: 'beberapa kontak',
  liveLocationMessage: 'lokasi langsung',
  pollCreationMessage: 'polling',
  pollCreationMessageV2: 'polling',
  pollCreationMessageV3: 'polling',
  eventMessage: 'acara',
  buttonsMessage: 'pesan dengan tombol',
  buttonsResponseMessage: 'jawaban tombol',
  templateMessage: 'pesan template',
  listMessage: 'pesan daftar pilihan',
  listResponseMessage: 'jawaban daftar pilihan',
  interactiveMessage: 'pesan interaktif',
  orderMessage: 'pesanan',
  productMessage: 'produk',
}

/** Buka pembungkus pesan sementara (disappearing messages). */
export function unwrapMessage(message: any): any {
  let content = message
  for (let i = 0; i < 5 && content?.ephemeralMessage?.message; i++) {
    content = content.ephemeralMessage.message
  }
  return content
}

function findMedia(message: any): { key: string; media: any } | null {
  const content = message.documentWithCaptionMessage?.message ?? message
  for (const key of Object.keys(MEDIA_LABELS)) {
    if (content[key]) {
      return { key, media: content[key] }
    }
  }
  return null
}

/**
 * Teks pengganti untuk pesan yang isinya tidak bisa ditampilkan (jenis belum didukung, atau media
 * tanpa id karena gagal diunduh gateway), supaya agent tetap tahu pelanggan mengirim sesuatu.
 */
export function unavailableNote(message: any): string | null {
  const found = findMedia(message)
  if (found) {
    if (found.media.id) {
      return null
    }
    const name = found.media.fileName ? ` "${found.media.fileName}"` : ''
    const note = `[Pelanggan mengirim ${MEDIA_LABELS[found.key]}${name} yang gagal diunduh, cek di HP]`
    return found.media.caption ? `${note}\n${found.media.caption}` : note
  }
  for (const [key, label] of Object.entries(UNSUPPORTED_LABELS)) {
    if (message[key]) {
      return `[Pelanggan mengirim ${label} yang tidak bisa ditampilkan, cek di HP]`
    }
  }
  return null
}

/** Pesan suara/audio, stiker, dan dokumen tanpa keterangan dalam format WhatsApp Cloud API. */
export function mapMedia(message: any): Record<string, any> | null {
  if (message.audioMessage) {
    const { mimetype, fileSha256, id, ptt } = message.audioMessage
    return {
      type: 'audio',
      audio: { mime_type: mimetype, sha256: fileSha256, id, voice: !!ptt },
    }
  }
  if (message.stickerMessage) {
    const { mimetype, fileSha256, id, isAnimated } = message.stickerMessage
    return {
      type: 'sticker',
      sticker: {
        mime_type: mimetype,
        sha256: fileSha256,
        id,
        animated: !!isAnimated,
      },
    }
  }
  if (message.documentMessage) {
    const { mimetype, fileSha256, id, fileName, title, caption } =
      message.documentMessage
    return {
      type: 'document',
      document: {
        mime_type: mimetype,
        sha256: fileSha256,
        id,
        filename: fileName || title || 'dokumen',
        ...(caption ? { caption } : {}),
      },
    }
  }
  return null
}

/** Pesan yang di-reply. */
export function mapQuoted(message: any): { from: string; id: string } | null {
  const info = (
    message.audioMessage ??
    message.stickerMessage ??
    message.documentMessage
  )?.contextInfo
  if (!info?.stanzaId) {
    return null
  }
  const { participant = '', participantAlt = '' } = info
  return {
    from: (participant.endsWith('@s.whatsapp.net')
      ? participant
      : participantAlt
    ).replace('@s.whatsapp.net', ''),
    id: info.stanzaId,
  }
}
