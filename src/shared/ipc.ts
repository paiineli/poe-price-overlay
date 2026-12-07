// Channels between the main process and the overlay window.
export const Channel = {
  ItemCopied: 'item:copied',
  ItemFailed: 'item:failed',
  HideOverlay: 'overlay:hide'
} as const

export interface ItemCopiedPayload {
  text: string
}

export interface ItemFailedPayload {
  reason: string
}
