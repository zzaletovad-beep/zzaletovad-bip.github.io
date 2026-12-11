import { useEffect, useState } from 'react'
import { Download, ImageIcon, Loader2, RefreshCw, Sparkles, User, X } from 'lucide-react'

const STYLE_SUFFIX =
  ', game character sprite, full body, centered, solid white background, 2D game asset'
const GENERATE_ERROR_TEXT = 'Не удалось загрузить изображение. Попробуйте еще раз'

function buildImageUrl(userPrompt: string): string {
  const fullPrompt = `${userPrompt.trim()}${STYLE_SUFFIX}`
  const encodedPrompt = encodeURIComponent(fullPrompt)
  const seed = Math.floor(Math.random() * 100_000) + 1
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&nologo=true&seed=${seed}`
}

export default function App() {
  const [prompt, setPrompt] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isDownloading, setIsDownloading] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  useEffect(() => {
    if (!accountOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [accountOpen])

  const handleGenerate = () => {
    const value = prompt.trim()
    if (!value) {
      setError('Опишите персонажа — например: «киберпанк-кот в плаще»')
      return
    }
    setIsLoading(true)
    setError('')
    setImageUrl('')
    setImageUrl(buildImageUrl(value))
  }

  const handleImageLoad = () => {
    setIsLoading(false)
  }

  const handleImageError = () => {
    setIsLoading(false)
    setImageUrl('')
    setError(GENERATE_ERROR_TEXT)
  }

  const handleDownload = async () => {
    if (!imageUrl || isDownloading) return
    setIsDownloading(true)
    try {
      const response = await fetch(imageUrl)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = `avatarforge-${Date.now()}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(objectUrl)
    } catch {
      setError('Не удалось скачать файл. Попробуйте еще раз')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#F3F4F6] text-[#111827] antialiased">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-200/70 bg-[#F3F4F6]/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2 rounded-md text-lg font-extrabold tracking-tight outline-none transition-colors hover:text-[#2563EB] focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2"
          >
            <Sparkles className="h-5 w-5 text-[#2563EB]" strokeWidth={2.2} />
            AvatarForge
          </a>
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:border-gray-400 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2 active:bg-gray-100"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Личный кабинет</span>
            <span className="sm:hidden">Кабинет</span>
          </button>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="px-4 pt-14 pb-10 text-center sm:px-6 sm:pt-20 sm:pb-14">
        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
          Генератор 2D-персонажей
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
          Создайте уникальный спрайт для игры за 30 секунд
        </p>
      </section>

      {/* Workspace */}
      <main className="flex flex-1 justify-center px-4 pb-16 sm:px-6">
        <div className="w-full max-w-xl rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-8">
          <label
            htmlFor="prompt"
            className="mb-2 block text-sm font-semibold text-gray-800"
          >
            Описание персонажа
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value)
              if (error && error !== GENERATE_ERROR_TEXT) setError('')
            }}
            rows={4}
            placeholder="Опишите персонажа: киберпанк-кот, пиксельный рыцарь..."
            className={`w-full resize-none rounded-xl border bg-white px-4 py-3 text-base leading-relaxed text-gray-900 placeholder:text-gray-400 transition-colors focus:outline-none focus:ring-2 ${
              error
                ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                : 'border-gray-300 focus:border-[#2563EB] focus:ring-[#2563EB]/25'
            }`}
          />
          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2 active:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Генерация...
              </>
            ) : (
              'Сгенерировать'
            )}
          </button>

          {/* Result */}
          <div
            aria-live="polite"
            className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
          >
            <div className="relative flex aspect-square w-full items-center justify-center">
              {isLoading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gray-100">
                  <Loader2 className="h-10 w-10 animate-spin text-[#2563EB]" />
                  <span className="text-sm font-medium text-gray-500">
                    Создаем вашего персонажа...
                  </span>
                </div>
              )}

              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={`Сгенерированный персонаж: ${prompt.trim()}`}
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                  className="h-full w-full object-contain"
                  draggable={false}
                />
              ) : !isLoading && error === GENERATE_ERROR_TEXT ? (
                <div className="max-w-xs px-6 text-center">
                  <p className="text-sm leading-relaxed text-gray-500">
                    {GENERATE_ERROR_TEXT}
                  </p>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Повторить
                  </button>
                </div>
              ) : !isLoading ? (
                <div className="flex flex-col items-center gap-3 text-gray-400">
                  <ImageIcon className="h-10 w-10" strokeWidth={1.5} />
                  <span className="text-sm font-medium">
                    Здесь появится ваш персонаж
                  </span>
                </div>
              ) : null}
            </div>

            {imageUrl && !isLoading && !error && (
              <div className="border-t border-gray-200 bg-white p-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2 active:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isDownloading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {isDownloading ? 'Скачивание...' : 'Скачать PNG'}
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200/70 px-4 py-6 sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between text-sm text-gray-500">
          <span>AvatarForge</span>
          <span>© 2026</span>
        </div>
      </footer>

      {/* Account modal */}
      {accountOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4"
          onClick={() => setAccountOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-title"
            className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <h2
                id="account-title"
                className="text-lg font-bold tracking-tight"
              >
                Личный кабинет
              </h2>
              <button
                type="button"
                aria-label="Закрыть"
                onClick={() => setAccountOpen(false)}
                className="-m-1 flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Авторизация и сохранение истории генераций появятся после подключения
              бэкенда. Верстка интерфейса уже готова.
            </p>
            <button
              type="button"
              onClick={() => setAccountOpen(false)}
              className="mt-6 h-12 w-full cursor-pointer rounded-xl bg-[#2563EB] text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2 active:bg-[#1E40AF]"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
