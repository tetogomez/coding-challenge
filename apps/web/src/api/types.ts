export type OnboardingStep = 'DETAILS' | 'VALIDATION' | 'REVIEW'

export type ValidationStatus =
  | 'PENDING'
  | 'VALID'
  | 'PARTIAL'
  | 'INVALID'
  | 'UNAVAILABLE'

export interface ProviderItem {
  id: string
  name: string
}

export interface OnboardingSession {
  id: string
  companyName: string | null
  accountId: string | null
  apiKey: string | null
  step: OnboardingStep
  validationStatus: ValidationStatus
  providerItems: ProviderItem[] | null
  warnings: string[] | null
  errorReason: string | null
  validatedAt: string | null
  isLive: boolean
  createdAt: string
  updatedAt: string
}

export interface DetailsFormInput {
  companyName: string
  accountId: string
  apiKey: string
}