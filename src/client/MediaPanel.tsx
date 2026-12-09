import { useCallback, useEffect, useState } from 'react'
import { Icon } from './icons.tsx'
import { ProviderIcon } from './ProviderIcon.tsx'
import {
  downloadAgnesVideo,
  downloadVideo,
  generateAgnesImage,
  generateAgnesVideo,
  generateImage,
  generatePollinationsImage,
  generateVideo,
  getAgnesVideoStatus,
  getVideoStatus,
  listAgnesMediaModels,
  listMediaModels,
  listPollinationsModels,
  mediaModelNeedsConfirmation,
  pickDefaultMediaModel,
  type AgnesMediaModels,
  type MediaCatalog,
  type MediaModel,
  type PollinationsModel,
} from './media-api.ts'

interface MediaPanelProps {
  t: (key: string, params?: Record<string, unknown>) => string
}

type PendingAction = 'catalog' | 'image' | 'video' | 'status' | 'download' | 'pollinations-models' | 'pollinations-image' | 'agnes-models' | 'agnes-image' | 'agnes-video' | 'agnes-status' | 'agnes-download'

interface Feedback {
  title: string
  detail: string
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function selectedModel(current: string, models: readonly MediaModel[], allowPaid: boolean): string {
  return models.some((model) => model.id === current) ? current : pickDefaultMediaModel(models, allowPaid)
}

function modelLabel(model: MediaModel, allowPaid: boolean, t: MediaPanelProps['t']): string {
  const name = model.name?.trim()
  const identity = name === undefined || name === '' || name === model.id ? model.id : `${name} · ${model.id}`
  const price = model.free ? t('media.free') : allowPaid ? t('media.paidAllowed') : t('media.unverifiedFree')
  return `${model.preferred ? '★ ' : ''}${identity} · ${price}`
}

export function MediaPanel({ t }: MediaPanelProps) {
  const [catalog, setCatalog] = useState<MediaCatalog | null>(null)
  const [imagePrompt, setImagePrompt] = useState('')
  const [imageModel, setImageModel] = useState('')
  const [imageOutputName, setImageOutputName] = useState('')
  const [imageChargeConfirmed, setImageChargeConfirmed] = useState(false)
  const [imageProvider, setImageProvider] = useState<'openrouter' | 'pollinations' | 'agnes'>('openrouter')
  const [videoProvider, setVideoProvider] = useState<'openrouter' | 'agnes'>('openrouter')
  const [agnesModels, setAgnesModels] = useState<AgnesMediaModels | null>(null)
  const [agnesImageModel, setAgnesImageModel] = useState('')
  const [agnesImageSize, setAgnesImageSize] = useState('1K')
  const [agnesImageRatio, setAgnesImageRatio] = useState('1:1')
  const [agnesVideoSeconds, setAgnesVideoSeconds] = useState('5')
  const [agnesVideoRatio, setAgnesVideoRatio] = useState('16:9')
  const [jobBackend, setJobBackend] = useState<'openrouter' | 'agnes'>('openrouter')
  const [pollinationsModels, setPollinationsModels] = useState<PollinationsModel[] | null>(null)
  const [pollinationsModel, setPollinationsModel] = useState('')
  const [pollinationsWidth, setPollinationsWidth] = useState('1024')
  const [pollinationsHeight, setPollinationsHeight] = useState('1024')
  const [pollinationsUnavailable, setPollinationsUnavailable] = useState<string | null>(null)
  const [videoPrompt, setVideoPrompt] = useState('')
  const [videoModel, setVideoModel] = useState('')
  const [videoDuration, setVideoDuration] = useState('')
  const [videoChargeConfirmed, setVideoChargeConfirmed] = useState(false)
  const [jobId, setJobId] = useState('')
  const [videoOutputName, setVideoOutputName] = useState('')
  const [pending, setPending] = useState<PendingAction | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const loadCatalog = useCallback(async () => {
    setPending('catalog')
    setError(null)
    try {
      const next = await listMediaModels()
      setCatalog(next)
      setImageModel((current) => selectedModel(current, next.images, next.paid_images_enabled))
      setVideoModel((current) => selectedModel(current, next.videos, next.paid_videos_enabled))
      setImageChargeConfirmed(false)
      setVideoChargeConfirmed(false)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setPending(null)
    }
  }, [])

  useEffect(() => {
    void loadCatalog()
  }, [loadCatalog])

  const loadPollinationsModels = useCallback(async () => {
    setPending('pollinations-models')
    setPollinationsUnavailable(null)
    try {
      const models = await listPollinationsModels()
      setPollinationsModels(models)
      setPollinationsModel((current) => (models.some((model) => model.id === current) ? current : (models[0]?.id ?? '')))
    } catch (cause) {
      setPollinationsModels([])
      setPollinationsModel('flux')
      setPollinationsUnavailable(errorMessage(cause))
    } finally {
      setPending(null)
    }
  }, [])

  useEffect(() => {
    if (imageProvider === 'pollinations' && pollinationsModels === null) void loadPollinationsModels()
  }, [imageProvider, pollinationsModels, loadPollinationsModels])

  const loadAgnesModels = useCallback(async () => {
    setPending('agnes-models')
    try {
      const value = await listAgnesMediaModels()
      setAgnesModels(value)
      setAgnesImageModel((current) => (value.images.some((row) => row.id === current) ? current : (value.images[0]?.id ?? '')))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setPending(null)
    }
  }, [])

  useEffect(() => {
    if ((imageProvider === 'agnes' || videoProvider === 'agnes') && agnesModels === null) void loadAgnesModels()
  }, [imageProvider, videoProvider, agnesModels, loadAgnesModels])

  const run = async (action: Exclude<PendingAction, 'catalog'>, operation: () => Promise<Feedback>) => {
    if (pending !== null) return
    setPending(action)
    setError(null)
    setFeedback(null)
    try {
      setFeedback(await operation())
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setPending(null)
    }
  }

  const submitPollinationsImage = () => run('pollinations-image', async () => {
    if (imagePrompt.trim() === '') throw new Error(t('media.promptRequired'))
    const width = Number(pollinationsWidth)
    const height = Number(pollinationsHeight)
    if (!Number.isInteger(width) || width < 64 || width > 2048) throw new Error(t('media.dimensionInvalid'))
    if (!Number.isInteger(height) || height < 64 || height > 2048) throw new Error(t('media.dimensionInvalid'))
    const result = await generatePollinationsImage({
      prompt: imagePrompt.trim(),
      ...(pollinationsModel === '' ? {} : { model: pollinationsModel }),
      width,
      height,
      ...(imageOutputName.trim() === '' ? {} : { outputName: imageOutputName.trim() }),
    })
    return { title: t('media.imageDone'), detail: result.files.map((file) => file.path).join('\n') }
  })

  const submitAgnesImage = () => run('agnes-image', async () => {
    if (imagePrompt.trim() === '') throw new Error(t('media.promptRequired'))
    const result = await generateAgnesImage({
      prompt: imagePrompt.trim(),
      ...(agnesImageModel === '' ? {} : { model: agnesImageModel }),
      size: agnesImageSize,
      ratio: agnesImageRatio,
      ...(imageOutputName.trim() === '' ? {} : { outputName: imageOutputName.trim() }),
    })
    return { title: t('media.imageDone'), detail: result.files.map((file) => file.path).join('\n') }
  })

  const submitAgnesVideo = () => run('agnes-video', async () => {
    if (videoPrompt.trim() === '') throw new Error(t('media.promptRequired'))
    const seconds = Number(agnesVideoSeconds)
    if (!Number.isInteger(seconds) || seconds < 4 || seconds > 12) throw new Error(t('media.agnesSecondsInvalid'))
    const result = await generateAgnesVideo({ prompt: videoPrompt.trim(), seconds, aspect_ratio: agnesVideoRatio })
    setJobId(result.id)
    setJobBackend('agnes')
    return { title: t('media.videoSubmitted'), detail: `${result.id}${result.status === undefined ? '' : ` · ${result.status}`}` }
  })

  const submitImage = () => run('image', async () => {
    if (imageModel === '') throw new Error(t('media.modelRequired'))
    if (imageNeedsConfirmation && !imageChargeConfirmed) throw new Error(t('media.manualPaidRequired'))
    if (imagePrompt.trim() === '') throw new Error(t('media.promptRequired'))
    const acknowledgePossibleCharge = imageNeedsConfirmation && imageChargeConfirmed
    if (acknowledgePossibleCharge) setImageChargeConfirmed(false)
    const result = await generateImage({
      model: imageModel,
      prompt: imagePrompt.trim(),
      ...(imageOutputName.trim() === '' ? {} : { outputName: imageOutputName.trim() }),
      ...(acknowledgePossibleCharge ? { acknowledgePossibleCharge: true } : {}),
    })
    return { title: t('media.imageDone'), detail: `${result.manual_paid_override ? `${t('media.manualPaidUsed')}\n` : ''}${result.files.map((file) => file.path).join('\n')}` }
  })

  const submitVideo = () => run('video', async () => {
    if (videoModel === '') throw new Error(t('media.modelRequired'))
    if (videoNeedsConfirmation && !videoChargeConfirmed) throw new Error(t('media.manualPaidRequired'))
    if (videoPrompt.trim() === '') throw new Error(t('media.promptRequired'))
    const duration = videoDuration.trim() === '' ? undefined : Number(videoDuration)
    if (duration !== undefined && (!Number.isInteger(duration) || duration < 1 || duration > 60)) throw new Error(t('media.durationInvalid'))
    const acknowledgePossibleCharge = videoNeedsConfirmation && videoChargeConfirmed
    if (acknowledgePossibleCharge) setVideoChargeConfirmed(false)
    const result = await generateVideo({ model: videoModel, prompt: videoPrompt.trim(), ...(duration === undefined ? {} : { duration }), ...(acknowledgePossibleCharge ? { acknowledgePossibleCharge: true } : {}) })
    setJobId(result.id)
    setJobBackend('openrouter')
    return { title: t('media.videoSubmitted'), detail: `${result.manual_paid_override ? `${t('media.manualPaidUsed')}\n` : ''}${result.id}${result.status === undefined ? '' : ` · ${result.status}`}` }
  })

  const checkJob = () => run(jobBackend === 'agnes' ? 'agnes-status' : 'status', async () => {
    if (jobId.trim() === '') throw new Error(t('media.jobRequired'))
    const result = jobBackend === 'agnes' ? await getAgnesVideoStatus(jobId.trim()) : await getVideoStatus(jobId.trim())
    return { title: t('media.statusDone'), detail: JSON.stringify(result, null, 2) }
  })

  const downloadJob = () => run(jobBackend === 'agnes' ? 'agnes-download' : 'download', async () => {
    if (jobId.trim() === '') throw new Error(t('media.jobRequired'))
    const outputName = videoOutputName.trim() === '' ? undefined : videoOutputName.trim()
    const result = jobBackend === 'agnes' ? await downloadAgnesVideo(jobId.trim(), outputName) : await downloadVideo(jobId.trim(), outputName)
    return { title: t('media.downloadDone'), detail: result.path }
  })

  const busy = pending !== null
  const images = catalog?.images ?? []
  const videos = catalog?.videos ?? []
  const freeImages = images.filter((model) => model.free).length
  const freeVideos = videos.filter((model) => model.free).length
  const imageSelectionAvailable = imageModel !== ''
  const videoSelectionAvailable = videoModel !== ''
  const paidImagesEnabled = catalog?.paid_images_enabled === true
  const paidVideosEnabled = catalog?.paid_videos_enabled === true
  const selectedImage = images.find((model) => model.id === imageModel)
  const selectedVideo = videos.find((model) => model.id === videoModel)
  const imageNeedsConfirmation = selectedImage !== undefined && mediaModelNeedsConfirmation(selectedImage, paidImagesEnabled)
  const videoNeedsConfirmation = selectedVideo !== undefined && mediaModelNeedsConfirmation(selectedVideo, paidVideosEnabled)
  // Free backends need no paid-model confirmation, so only the OpenRouter branch gates on it.
  const imageCanSubmit = imageProvider !== 'openrouter' || (imageSelectionAvailable && (!imageNeedsConfirmation || imageChargeConfirmed))
  const videoCanSubmit = videoProvider !== 'openrouter' || (videoSelectionAvailable && (!videoNeedsConfirmation || videoChargeConfirmed))
  const imageAction = imageProvider === 'agnes' ? submitAgnesImage : imageProvider === 'pollinations' ? submitPollinationsImage : submitImage
  const imageBusy = pending === 'image' || pending === 'pollinations-image' || pending === 'agnes-image'
  const videoAction = videoProvider === 'agnes' ? submitAgnesVideo : submitVideo
  const videoBusy = pending === 'video' || pending === 'agnes-video'
  const hasJob = jobId.trim() !== ''

  return (
    <main className="dmp-media">
      <section className="dmp-media-catalog" aria-live="polite">
        <div className="dmp-media-catalog-copy">
          <strong>{t('media.catalog')}</strong>
          <span>{pending === 'catalog' ? t('media.catalogLoading') : `${images.length} ${t('media.imageCount')}（${freeImages} ${t('media.free')}） · ${videos.length} ${t('media.videoCount')}（${freeVideos} ${t('media.free')}）`}</span>
        </div>
        <em className="dmp-pill is-free">{t('media.priceProtection')}</em>
        <button type="button" className="dmp-btn" disabled={busy} onClick={() => void loadCatalog()}><Icon name="refresh" size={14} />{t('media.refresh')}</button>
      </section>

      {error !== null && <div className="dmp-banner is-error" role="alert">{error}</div>}
      {feedback !== null && <div className="dmp-banner is-ok" role="status" aria-live="polite"><strong>{feedback.title}</strong><pre>{feedback.detail}</pre></div>}

      <div className="dmp-media-grid">
        <section className="dmp-card">
          <div className="dmp-card-head">
            <div className="dmp-card-title">
              <span className="dmp-card-icon" aria-hidden="true"><Icon name="media" size={16} /></span>
              <div><h3>{t('media.imageTitle')}</h3><p>{t('media.imageDescription')}</p></div>
            </div>
          </div>
          <div className="dmp-segments" role="radiogroup" aria-label={t('media.imageProvider')}>
            {(['openrouter', 'pollinations', 'agnes'] as const).map((provider) => (
              <button
                key={provider}
                type="button"
                role="radio"
                aria-checked={imageProvider === provider}
                className={imageProvider === provider ? 'is-active' : ''}
                disabled={busy}
                onClick={() => setImageProvider(provider)}
              ><ProviderIcon id={provider} size={13} colored />{t(provider === 'openrouter' ? 'media.providerOpenRouter' : provider === 'pollinations' ? 'media.providerPollinations' : 'media.providerAgnes')}</button>
            ))}
          </div>
          {imageProvider === 'agnes' ? (
            <>
              {agnesModels !== null && !agnesModels.credential_ready && <p className="dmp-note" role="alert">{t('media.agnesKeyMissing')}</p>}
              <label className="dmp-field">
                <span>{t('media.model')}</span>
                <select value={agnesImageModel} onChange={(event) => setAgnesImageModel(event.currentTarget.value)} disabled={busy}>
                  {(agnesModels?.images ?? []).map((row) => <option key={row.id} value={row.id}>{row.id}</option>)}
                </select>
              </label>
              <div className="dmp-field-pair">
                <label className="dmp-field">
                  <span>{t('media.size')}</span>
                  <select value={agnesImageSize} onChange={(event) => setAgnesImageSize(event.currentTarget.value)} disabled={busy}>
                    {(agnesModels?.images[0]?.supported_sizes ?? ['1K', '2K', '3K', '4K']).map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                </label>
                <label className="dmp-field">
                  <span>{t('media.ratio')}</span>
                  <select value={agnesImageRatio} onChange={(event) => setAgnesImageRatio(event.currentTarget.value)} disabled={busy}>
                    {(agnesModels?.images[0]?.supported_ratios ?? ['1:1']).map((ratio) => <option key={ratio} value={ratio}>{ratio}</option>)}
                  </select>
                </label>
              </div>
            </>
          ) : imageProvider === 'pollinations' ? (
            <>
              <label className="dmp-field">
                <span>{t('media.model')}</span>
                <select value={pollinationsModel} onChange={(event) => setPollinationsModel(event.currentTarget.value)} disabled={busy}>
                  {(pollinationsModels ?? [{ id: 'flux', free: true }]).map((model) => <option key={model.id} value={model.id}>{model.id}</option>)}
                </select>
              </label>
              {pollinationsUnavailable !== null && <p className="dmp-note" role="status">{t('media.pollinationsFallback', { message: pollinationsUnavailable })}</p>}
              <div className="dmp-field-pair">
                <label className="dmp-field">
                  <span>{t('media.width')}</span>
                  <input type="number" min="64" max="2048" step="1" value={pollinationsWidth} onChange={(event) => setPollinationsWidth(event.currentTarget.value)} disabled={busy} />
                </label>
                <label className="dmp-field">
                  <span>{t('media.height')}</span>
                  <input type="number" min="64" max="2048" step="1" value={pollinationsHeight} onChange={(event) => setPollinationsHeight(event.currentTarget.value)} disabled={busy} />
                </label>
              </div>
            </>
          ) : (
            <label className="dmp-field">
              <span>{t('media.model')}</span>
              <select value={imageModel} onChange={(event) => { setImageModel(event.currentTarget.value); setImageChargeConfirmed(false) }} disabled={busy || images.length === 0}>
                {images.length === 0 && <option value="">{t('media.noModels')}</option>}
                {images.length > 0 && !imageSelectionAvailable && <option value="">{t('media.chooseModel')}</option>}
                {images.map((model) => <option key={model.id} value={model.id}>{modelLabel(model, paidImagesEnabled, t)}</option>)}
              </select>
            </label>
          )}
          {imageProvider === 'openrouter' && imageNeedsConfirmation && <label className="dmp-paid-confirm">
            <input type="checkbox" checked={imageChargeConfirmed} onChange={(event) => setImageChargeConfirmed(event.currentTarget.checked)} disabled={busy} />
            <span><strong>{t('media.manualPaidTitle')}</strong><small>{t('media.manualPaidDescription')}</small></span>
          </label>}
          <label className="dmp-field">
            <span>{t('media.prompt')}</span>
            <textarea value={imagePrompt} onChange={(event) => setImagePrompt(event.currentTarget.value)} placeholder={t('media.imagePromptPlaceholder')} />
          </label>
          <label className="dmp-field">
            <span>{t('media.outputOptional')}</span>
            <input value={imageOutputName} onChange={(event) => setImageOutputName(event.currentTarget.value)} placeholder="my-image" />
          </label>
          <div className="dmp-card-actions">
            <button type="button" className="dmp-btn is-primary is-block" disabled={busy || !imageCanSubmit} onClick={() => void imageAction()}>
              {imageBusy ? t('media.running') : t('media.generateImage')}
            </button>
          </div>
        </section>

        <section className="dmp-card">
          <div className="dmp-card-head">
            <div className="dmp-card-title">
              <span className="dmp-card-icon" aria-hidden="true"><Icon name="video" size={16} /></span>
              <div><h3>{t('media.videoTitle')}</h3><p>{t('media.videoDescription')}</p></div>
            </div>
          </div>
          <div className="dmp-segments" role="radiogroup" aria-label={t('media.videoProvider')}>
            {(['openrouter', 'agnes'] as const).map((provider) => (
              <button
                key={provider}
                type="button"
                role="radio"
                aria-checked={videoProvider === provider}
                className={videoProvider === provider ? 'is-active' : ''}
                disabled={busy}
                onClick={() => setVideoProvider(provider)}
              ><ProviderIcon id={provider} size={13} colored />{t(provider === 'openrouter' ? 'media.providerOpenRouter' : 'media.providerAgnes')}</button>
            ))}
          </div>
          {videoProvider === 'agnes' ? (
            <>
              {agnesModels !== null && !agnesModels.credential_ready && <p className="dmp-note" role="alert">{t('media.agnesKeyMissing')}</p>}
              <label className="dmp-field">
                <span>{t('media.model')}</span>
                <select value={agnesModels?.videos[0]?.id ?? 'agnes-video-2.5-flash'} disabled>
                  <option value={agnesModels?.videos[0]?.id ?? 'agnes-video-2.5-flash'}>{agnesModels?.videos[0]?.id ?? 'agnes-video-2.5-flash'} · 720P</option>
                </select>
              </label>
              <div className="dmp-field-pair">
                <label className="dmp-field">
                  <span>{t('media.seconds')}</span>
                  <input type="number" min="4" max="12" step="1" value={agnesVideoSeconds} onChange={(event) => setAgnesVideoSeconds(event.currentTarget.value)} disabled={busy} />
                </label>
                <label className="dmp-field">
                  <span>{t('media.ratio')}</span>
                  <select value={agnesVideoRatio} onChange={(event) => setAgnesVideoRatio(event.currentTarget.value)} disabled={busy}>
                    {(agnesModels?.videos[0]?.supported_aspect_ratios ?? ['16:9']).map((ratio) => <option key={ratio} value={ratio}>{ratio}</option>)}
                  </select>
                </label>
              </div>
            </>
          ) : (
            <>
              <label className="dmp-field">
                <span>{t('media.model')}</span>
                <select value={videoModel} onChange={(event) => { setVideoModel(event.currentTarget.value); setVideoChargeConfirmed(false) }} disabled={busy || videos.length === 0}>
                  {videos.length === 0 && <option value="">{t('media.noModels')}</option>}
                  {videos.length > 0 && !videoSelectionAvailable && <option value="">{t('media.chooseModel')}</option>}
                  {videos.map((model) => <option key={model.id} value={model.id}>{modelLabel(model, paidVideosEnabled, t)}</option>)}
                </select>
              </label>
              {videoNeedsConfirmation && <label className="dmp-paid-confirm">
                <input type="checkbox" checked={videoChargeConfirmed} onChange={(event) => setVideoChargeConfirmed(event.currentTarget.checked)} disabled={busy} />
                <span><strong>{t('media.manualPaidTitle')}</strong><small>{t('media.manualPaidDescription')}</small></span>
              </label>}
              <label className="dmp-field">
                <span>{t('media.durationOptional')}</span>
                <input type="number" min="1" max="60" step="1" value={videoDuration} onChange={(event) => setVideoDuration(event.currentTarget.value)} placeholder="5" disabled={busy} />
              </label>
            </>
          )}
          <label className="dmp-field">
            <span>{t('media.prompt')}</span>
            <textarea value={videoPrompt} onChange={(event) => setVideoPrompt(event.currentTarget.value)} placeholder={t('media.videoPromptPlaceholder')} disabled={busy} />
          </label>
          <div className="dmp-card-actions">
            <button type="button" className="dmp-btn is-primary is-block" disabled={busy || !videoCanSubmit} onClick={() => void videoAction()}>
              {videoBusy ? t('media.running') : t('media.generateVideo')}
            </button>
          </div>
        </section>
      </div>

      <section className="dmp-card">
        <div className="dmp-card-head">
          <div className="dmp-card-title">
            <span className="dmp-card-icon" aria-hidden="true"><Icon name="download" size={16} /></span>
            <div><h3>{t('media.jobsTitle')}</h3><p>{t('media.jobsDescription')}</p></div>
          </div>
        </div>
        <div className="dmp-segments" role="radiogroup" aria-label={t('media.jobsProvider')}>
          {(['openrouter', 'agnes'] as const).map((provider) => (
            <button
              key={provider}
              type="button"
              role="radio"
              aria-checked={jobBackend === provider}
              className={jobBackend === provider ? 'is-active' : ''}
              disabled={busy}
              onClick={() => setJobBackend(provider)}
            ><ProviderIcon id={provider} size={13} colored />{t(provider === 'openrouter' ? 'media.providerOpenRouter' : 'media.providerAgnes')}</button>
          ))}
        </div>
        <div className="dmp-field-pair">
          <label className="dmp-field">
            <span>{t('media.jobId')}</span>
            <input value={jobId} onChange={(event) => setJobId(event.currentTarget.value)} placeholder="generation-id" disabled={busy} />
          </label>
          <label className="dmp-field">
            <span>{t('media.outputOptional')}</span>
            <input value={videoOutputName} onChange={(event) => setVideoOutputName(event.currentTarget.value)} placeholder="my-video" disabled={busy} />
          </label>
        </div>
        <div className="dmp-card-actions">
          <button type="button" className="dmp-btn" disabled={busy || !hasJob} onClick={() => void checkJob()}>
            {pending === 'status' || pending === 'agnes-status' ? t('media.running') : t('media.checkStatus')}
          </button>
          <button type="button" className="dmp-btn is-primary" disabled={busy || !hasJob} onClick={() => void downloadJob()}>
            {pending === 'download' || pending === 'agnes-download' ? t('media.running') : t('media.downloadVideo')}
          </button>
        </div>
      </section>
    </main>
  )
}
