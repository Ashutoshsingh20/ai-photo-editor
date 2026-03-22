import { useState, useRef } from 'react'
import './App.css'

type FilterType = 'none' | 'grayscale' | 'sepia' | 'blur' | 'brightness' | 'contrast' | 'invert' | 'saturate'

interface ImageState {
  original: string | null
  filtered: string | null
  filter: FilterType
  filterValue: number
}

function App() {
  const [image, setImage] = useState<ImageState>({
    original: null,
    filtered: null,
    filter: 'none',
    filterValue: 100
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const imgSrc = event.target?.result as string
      setImage({
        original: imgSrc,
        filtered: imgSrc,
        filter: 'none',
        filterValue: 100
      })
    }
    reader.readAsDataURL(file)
  }

  const applyFilter = (filterType: FilterType, value: number = 100) => {
    if (!image.original || !canvasRef.current) return

    setIsProcessing(true)
    const img = new Image()
    img.src = image.original

    img.onload = () => {
      const canvas = canvasRef.current!
      const ctx = canvas.getContext('2d')!
      
      canvas.width = img.width
      canvas.height = img.height

      ctx.filter = getFilterString(filterType, value)
      ctx.drawImage(img, 0, 0)

      const filteredImage = canvas.toDataURL('image/png')
      setImage(prev => ({
        ...prev,
        filtered: filteredImage,
        filter: filterType,
        filterValue: value
      }))
      setIsProcessing(false)
    }
  }

  const getFilterString = (filter: FilterType, value: number): string => {
    switch (filter) {
      case 'grayscale':
        return `grayscale(${value}%)`
      case 'sepia':
        return `sepia(${value}%)`
      case 'blur':
        return `blur(${value / 20}px)`
      case 'brightness':
        return `brightness(${value}%)`
      case 'contrast':
        return `contrast(${value}%)`
      case 'invert':
        return `invert(${value}%)`
      case 'saturate':
        return `saturate(${value}%)`
      default:
        return 'none'
    }
  }

  const handleFilterChange = (filterType: FilterType) => {
    const defaultValue = filterType === 'none' ? 100 : 
                         filterType === 'blur' ? 0 : 100
    applyFilter(filterType, defaultValue)
  }

  const handleValueChange = (value: number) => {
    applyFilter(image.filter, value)
  }

  const downloadImage = () => {
    if (!image.filtered) return
    
    const link = document.createElement('a')
    link.download = `ai-edited-${Date.now()}.png`
    link.href = image.filtered
    link.click()
  }

  const resetImage = () => {
    setImage({
      original: null,
      filtered: null,
      filter: 'none',
      filterValue: 100
    })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const autoEnhance = () => {
    if (!image.original || !canvasRef.current) return
    
    setIsProcessing(true)
    const img = new Image()
    img.src = image.original

    img.onload = () => {
      const canvas = canvasRef.current!
      const ctx = canvas.getContext('2d')!
      
      canvas.width = img.width
      canvas.height = img.height

      // AI-simulated auto-enhance: brightness + contrast + saturation
      ctx.filter = 'brightness(110%) contrast(115%) saturate(120%)'
      ctx.drawImage(img, 0, 0)

      const enhancedImage = canvas.toDataURL('image/png')
      setImage(prev => ({
        ...prev,
        filtered: enhancedImage,
        filter: 'none',
        filterValue: 100
      }))
      setIsProcessing(false)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🎨 AI Photo Editor</h1>
        <p className="tagline">Transform your images with AI-powered filters</p>
      </header>

      <main className="main-content">
        <div className="upload-section">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
            id="file-input"
          />
          <label htmlFor="file-input" className="upload-btn">
            📤 Upload Image
          </label>
          {image.original && (
            <button onClick={resetImage} className="reset-btn">
              🔄 Reset
            </button>
          )}
        </div>

        {image.filtered && (
          <>
            <div className="image-container">
              <img src={image.filtered} alt="Edited" className="preview-image" />
              {isProcessing && <div className="processing-overlay">Processing...</div>}
            </div>

            <div className="controls">
              <div className="ai-controls">
                <button onClick={autoEnhance} className="ai-btn" disabled={isProcessing}>
                  ✨ AI Auto-Enhance
                </button>
                <button onClick={downloadImage} className="download-btn">
                  💾 Download
                </button>
              </div>

              <div className="filters">
                <h3>Filters</h3>
                <div className="filter-buttons">
                  {(['none', 'grayscale', 'sepia', 'blur', 'brightness', 'contrast', 'invert', 'saturate'] as FilterType[]).map(filter => (
                    <button
                      key={filter}
                      onClick={() => handleFilterChange(filter)}
                      className={`filter-btn ${image.filter === filter ? 'active' : ''}`}
                      disabled={isProcessing}
                    >
                      {filter.charAt(0).toUpperCase() + filter.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {image.filter !== 'none' && (
                <div className="slider-control">
                  <label>
                    Intensity: {image.filterValue}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={image.filterValue}
                    onChange={(e) => handleValueChange(Number(e.target.value))}
                    className="slider"
                    disabled={isProcessing}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {!image.original && (
          <div className="placeholder">
            <div className="placeholder-content">
              <span className="placeholder-icon">🖼️</span>
              <p>Upload an image to get started</p>
              <p className="placeholder-hint">Supports: JPG, PNG, GIF, WebP</p>
            </div>
          </div>
        )}
      </main>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <footer className="footer">
        <p>Built with React + TypeScript | AI-Powered Photo Editing</p>
      </footer>
    </div>
  )
}

export default App
