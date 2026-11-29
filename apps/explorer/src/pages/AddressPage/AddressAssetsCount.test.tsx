import { useFetchAddressBalances } from '@alephium/shared-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import AddressAssetsCount from './AddressAssetsCount'

vi.mock('@alephium/shared-react', () => ({ useFetchAddressBalances: vi.fn() }))
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (text: string) => text }) }))
vi.mock('@/pages/AddressInfoPage/InfoGrid', () => ({
  default: {
    Cell: ({ value }: { value?: React.ReactNode }) => <span>{value === undefined ? 'loading' : value}</span>
  }
}))

describe('AddressAssetsCount', () => {
  it.each([
    { count: 999, isLoading: false, isError: false, expected: '999' },
    { count: 1000, isLoading: false, isError: false, expected: '1,000' },
    { count: 0, isLoading: false, isError: false, expected: '0' },
    { count: undefined, isLoading: false, isError: false, expected: '0' },
    { count: 1000, isLoading: true, isError: false, expected: 'loading' },
    { count: 1000, isLoading: false, isError: true, expected: '-' }
  ])('renders $expected for the query state', ({ count, isLoading, isError, expected }) => {
    const data =
      count === undefined
        ? undefined
        : Array.from({ length: count }, (_, index) => ({
            id: index.toString(16).padStart(64, '0'),
            totalBalance: '1',
            lockedBalance: '0',
            availableBalance: '1'
          }))

    vi.mocked(useFetchAddressBalances).mockReturnValue({ data, isLoading, isError })

    expect(renderToStaticMarkup(<AddressAssetsCount addressStr="address" />)).toBe(`<span>${expected}</span>`)
  })
})
