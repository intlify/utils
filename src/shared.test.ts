import { describe, expect, test } from 'vite-plus/test'
import {
  createPathIndexLanguageParser,
  isLocale,
  normalizeLanguageName,
  parseAcceptLanguage,
  pathLanguageParser,
  toLocale,
  validateLangTag
} from './shared.ts'

describe('isLocale', () => {
  test('Locale instance', () => {
    expect(isLocale(new Intl.Locale('en-US'))).toBe(true)
  })

  test('not Locale instance', () => {
    expect(isLocale('en-US')).toBe(false)
  })
})

describe('toLocale', () => {
  test('language tag', () => {
    expect(toLocale('en-US').toString()).toBe('en-US')
  })

  test('Intl.Locale instance', () => {
    const locale = new Intl.Locale('en-US')
    expect(toLocale(locale).toString()).toBe('en-US')
  })

  test('invalid language tag', () => {
    expect(() => toLocale('')).toThrowError(RangeError)
  })
})

describe('parseAcceptLanguage', () => {
  test('basic: ja,en-US;q=0.7,en;q=0.3', () => {
    expect(parseAcceptLanguage('ja,en-US;q=0.7,en;q=0.3')).toEqual(['ja', 'en-US', 'en'])
  })

  test('q-factor nothing: ja,en-US', () => {
    expect(parseAcceptLanguage('ja,en-US')).toEqual(['ja', 'en-US'])
  })

  test('single: ja', () => {
    expect(parseAcceptLanguage('ja')).toEqual(['ja'])
  })

  test('any language: *', () => {
    expect(parseAcceptLanguage('*')).toEqual([])
  })

  test('empty: ""', () => {
    expect(parseAcceptLanguage('')).toEqual([])
  })

  test.each([
    ['whitespace', 'en, fr', ['en', 'fr']],
    ['whitespace around q', ' en ; q=0.5 , fr', ['fr', 'en']],
    ['sorted by q', 'fr;q=0.5, en', ['en', 'fr']],
    ['equal q keeps order', 'de;q=0.5, fr;q=0.5, en', ['en', 'de', 'fr']],
    ['q=0 dropped', 'en;q=0, fr', ['fr']]
  ])('%s: %s', (_, header, expected) => {
    expect(parseAcceptLanguage(header)).toEqual(expected)
  })
})

describe('validateLangTag', () => {
  test('valid', () => {
    expect(validateLangTag('en-US')).toBe(true)
  })

  test('invalid', () => {
    expect(validateLangTag('j')).toBe(false)
  })
})

describe('normalizeLanguageName', () => {
  test('basic: en_US', () => {
    expect(normalizeLanguageName('en_US')).toBe('en-US')
  })

  test('language only: en', () => {
    expect(normalizeLanguageName('en')).toBe('en')
  })

  test('has encoding: en_US.UTF-8', () => {
    expect(normalizeLanguageName('en_US.UTF-8')).toBe('en-US')
  })

  test('empty', () => {
    expect(normalizeLanguageName('')).toBe('')
  })
})

describe('PathIndexLanguageParser', () => {
  test('default index: 0', () => {
    expect(pathLanguageParser('/en/hello')).toEqual('en')
  })

  test('index 1', () => {
    const parser = createPathIndexLanguageParser(1)
    expect(parser('/hello/ja/bar')).toEqual('ja')
  })

  test('empty', () => {
    expect(pathLanguageParser('/')).toEqual('')
  })
})
