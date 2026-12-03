export type ToastVariant = 'success' | 'error' | 'info'

export type ToastMessage = { id: number; variant: ToastVariant; message: string }

export type Notify = (variant: ToastVariant, message: string) => void
