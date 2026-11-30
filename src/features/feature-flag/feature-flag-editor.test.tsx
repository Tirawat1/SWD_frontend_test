import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { FeatureFlagEditor } from './components/feature-flag-editor'

vi.mock('@monaco-editor/react', () => ({
  default: ({ value }: { value: string }) => (
    <pre data-testid="json-preview">{value}</pre>
  ),
}))

vi.mock('@tanstack/react-router', () => ({
  ClientOnly: ({ children }: { children: React.ReactNode }) => children,
}))

afterEach(cleanup)

const type = (element: HTMLElement, value: string) => {
  fireEvent.change(element, { target: { value } })
  fireEvent.blur(element)
}

const findInlineError = async (text: string | RegExp) => {
  const matches = await screen.findAllByText(text)
  return matches.find((el) => el.getAttribute('role') === 'alert')
}

const preview = () => screen.getByTestId('json-preview').textContent ?? ''

describe('FeatureFlagEditor', () => {
  it('adds and removes a variation', () => {
    render(<FeatureFlagEditor />)
    expect(screen.getAllByLabelText(/^Variation name/)).toHaveLength(2)

    fireEvent.click(screen.getByRole('button', { name: 'Add variation' }))
    expect(screen.getAllByLabelText(/^Variation name/)).toHaveLength(3)

    fireEvent.click(screen.getByRole('button', { name: 'Remove variation 3' }))
    expect(screen.getAllByLabelText(/^Variation name/)).toHaveLength(2)
  })

  it('builds a rule with a nested or-group', () => {
    render(<FeatureFlagEditor />)
    fireEvent.click(screen.getByRole('button', { name: 'Add rule' }))

    type(screen.getAllByLabelText('Attribute')[0], 'role')
    type(screen.getAllByLabelText('Value')[0], 'admin')

    fireEvent.click(screen.getByRole('button', { name: 'Add group' }))
    type(screen.getAllByLabelText('Attribute')[1], 'country')
    type(screen.getAllByLabelText('Value')[1], 'TH')

    fireEvent.click(screen.getAllByRole('button', { name: 'Add condition' })[1])
    type(screen.getAllByLabelText('Attribute')[2], 'country')
    type(screen.getAllByLabelText('Value')[2], 'SG')
    fireEvent.change(screen.getAllByLabelText('Combinator')[1], {
      target: { value: 'or' },
    })

    const query = 'role eq "admin" and (country eq "TH" or country eq "SG")'
    expect(screen.getByTestId('query-preview').textContent).toBe(query)
    expect(preview()).toContain(JSON.stringify(query))
  })

  it('shows an inline error on duplicate variation names', async () => {
    render(<FeatureFlagEditor />)
    type(screen.getByLabelText('Variation name 2'), 'enabled')
    expect(await findInlineError('Variation names must be unique')).toBeTruthy()
  })

  it('flags the default rule when its variation is removed', async () => {
    render(<FeatureFlagEditor />)
    fireEvent.click(screen.getByRole('button', { name: 'Add variation' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove variation 2' }))
    expect(
      await findInlineError(/Variation "disabled" does not exist/),
    ).toBeTruthy()
  })

  it('updates the JSON preview and error count live', async () => {
    render(<FeatureFlagEditor />)
    expect(screen.getByText('Valid')).toBeTruthy()

    type(screen.getByLabelText('Flag name'), 'checkout-v2')
    expect(preview()).toContain('"checkout-v2"')

    type(screen.getByLabelText('Flag name'), 'bad key')
    expect(await screen.findByText('1 error')).toBeTruthy()
    expect(screen.getByText(/^key:/)).toBeTruthy()
  })

  it('reorders rules', () => {
    render(<FeatureFlagEditor />)
    fireEvent.click(screen.getByRole('button', { name: 'Add rule' }))
    fireEvent.click(screen.getByRole('button', { name: 'Add rule' }))
    type(screen.getByLabelText('Rule name 1'), 'first')

    fireEvent.click(screen.getByRole('button', { name: 'Move rule 1 down' }))
    expect(
      (screen.getByLabelText('Rule name 2') as HTMLInputElement).value,
    ).toBe('first')
  })

  it('serves a percentage split', () => {
    render(<FeatureFlagEditor />)
    fireEvent.change(screen.getByLabelText('Default rule serve mode'), {
      target: { value: 'percentage' },
    })
    expect(preview()).toContain('"percentage"')
    expect(screen.getByText('Valid')).toBeTruthy()
  })
})
