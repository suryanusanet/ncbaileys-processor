export const NATS_SERVERS = process.env.NATS_SERVERS || 'nats://localhost:4222'
export const NATS_TOKEN = process.env.NATS_TOKEN || ''
export const MAX_BACKOFF_DELAY_SECONDS =
  process.env.MAX_BACKOFF_DELAY_SECONDS || 8
export const MIN_BACKOFF_DELAY_SECONDS =
  process.env.MIN_BACKOFF_DELAY_SECONDS || 1
export const WABA_MESSAGE_TEMPLATE = process.env.WABA_MESSAGE_TEMPLATE || ''
export const WABA_WEBHOOK_CONFIG = process.env.WABA_WEBHOOK_CONFIG || '{}'
export const ARCHIVE_WEBHOOK_CONFIG = process.env.ARCHIVE_WEBHOOK_CONFIG || '{}'
export const ARCHIVE_MESSAGE_TEMPLATE =
  process.env.ARCHIVE_MESSAGE_TEMPLATE || ''

// Akun yang hanya dipakai untuk mengirim (mis. nomor coexistence: pesan masuk sudah diterima lewat
// WhatsApp Cloud API), pesan masuknya tidak diteruskan ke webhook. JSON array msisdn.
export const SEND_ONLY_ACCOUNTS: string[] = JSON.parse(
  process.env.SEND_ONLY_ACCOUNTS || '[]',
)
// Edit pesan dari HP bisnis ke webhook arsip; mati secara default karena endpoint arsip
// nusawachannel (/api/messages) menyimpannya sebagai pesan baru.
export const ARCHIVE_FORWARD_EDITS =
  process.env.ARCHIVE_FORWARD_EDITS === 'true'
