import { useMemo, useState } from 'react'
import { Book } from '../../types'
import contentService from '../../services/ContentService'
import { useApp } from '../../hooks/useApp'
import { useToast } from '../../hooks/useToast'
import { fireConfetti } from '../../utils/confetti'
import Modal from '../ui/Modal'
import ProgressBar from '../ui/ProgressBar'
import './LibraryScreen.css'

const GENRE_EMOJI: Record<string, string> = {
  Fantasy: '🐉',
  'Science Fiction': '🚀',
  Adventure: '🗺️',
  Mystery: '🔍',
  Science: '🔬',
}

const LibraryScreen = () => {
  const { bookProgress, updateBookProgress } = useApp()
  const { showToast } = useToast()

  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('All')
  const [openBook, setOpenBook] = useState<Book | null>(null)
  const [page, setPage] = useState(0)

  const genres = useMemo(() => ['All', ...contentService.getGenres()], [])

  const books = useMemo(() => {
    let result = query.trim() ? contentService.searchBooks(query.trim()) : contentService.getAllBooks()
    if (genre !== 'All') {
      result = result.filter((b) => b.genre === genre)
    }
    return result
  }, [query, genre])

  const progressFor = (bookId: string) => bookProgress.find((p) => p.bookId === bookId)

  const openDetail = (book: Book) => {
    const existing = progressFor(book.id)
    setPage(existing ? Math.round((existing.progress / 100) * book.pages) : 0)
    setOpenBook(book)
  }

  const savePage = () => {
    if (!openBook) return
    const pct = Math.round((page / openBook.pages) * 100)
    updateBookProgress(openBook.id, pct)
    if (pct >= 100) {
      celebrateFinish()
    } else {
      showToast(`Page ${page} saved — happy reading! 📖`, 'success')
      setOpenBook(null)
    }
  }

  const finishBook = () => {
    if (!openBook) return
    updateBookProgress(openBook.id, 100)
    celebrateFinish()
  }

  const celebrateFinish = () => {
    fireConfetti()
    showToast('Book finished! +100 points 🎉', 'success')
    setOpenBook(null)
  }

  const openProgress = openBook ? progressFor(openBook.id) : undefined

  return (
    <div className="library-screen">
      <div className="screen-container">
        <header className="screen-header">
          <h1>📖 Book Library</h1>
          <p>Find your next favorite adventure — {contentService.getAllBooks().length} books to explore!</p>
        </header>

        <div className="library-controls">
          <input
            type="search"
            className="library-search"
            placeholder="Search books or authors…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search books"
          />
          <div className="genre-chips" role="group" aria-label="Filter by genre">
            {genres.map((g) => (
              <button
                key={g}
                className={`genre-chip ${genre === g ? 'active' : ''}`}
                onClick={() => setGenre(g)}
              >
                {g !== 'All' && <span aria-hidden="true">{GENRE_EMOJI[g] ?? '📚'} </span>}
                {g}
              </button>
            ))}
          </div>
        </div>

        {books.length === 0 ? (
          <div className="library-empty">
            <span className="library-empty-icon" aria-hidden="true">
              🔍
            </span>
            <h3>No books found</h3>
            <p>Try a different search or genre!</p>
          </div>
        ) : (
          <div className="book-grid">
            {books.map((book, i) => {
              const progress = progressFor(book.id)
              return (
                <button
                  key={book.id}
                  className="book-card"
                  style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}
                  onClick={() => openDetail(book)}
                  aria-label={`Open ${book.title} by ${book.author}`}
                >
                  <div className="book-cover" style={{ background: book.cover }}>
                    <span className="book-cover-emoji" aria-hidden="true">
                      {GENRE_EMOJI[book.genre] ?? '📖'}
                    </span>
                    {book.featured && <span className="book-featured">⭐ Featured</span>}
                    {progress?.completed && <span className="book-done">✅ Finished</span>}
                  </div>
                  <div className="book-info">
                    <h3 className="book-title">{book.title}</h3>
                    <p className="book-author">{book.author}</p>
                    <div className="book-meta">
                      <span className="book-rating">★ {book.rating}</span>
                      <span className={`book-difficulty diff-${book.difficulty}`}>
                        {book.difficulty}
                      </span>
                      <span className="book-genre">{book.genre}</span>
                    </div>
                    {progress && progress.progress > 0 && !progress.completed && (
                      <div className="book-progress">
                        <ProgressBar
                          value={progress.progress}
                          max={100}
                          label={`${book.title} progress`}
                        />
                        <span className="book-progress-label">{progress.progress}%</span>
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <Modal isOpen={openBook !== null} onClose={() => setOpenBook(null)} title={openBook?.title}>
        {openBook && (
          <div className="book-detail">
            <div className="book-detail-cover" style={{ background: openBook.cover }}>
              <span aria-hidden="true">{GENRE_EMOJI[openBook.genre] ?? '📖'}</span>
            </div>
            <p className="book-detail-author">by {openBook.author}</p>
            <div className="book-detail-chips">
              <span className="detail-chip">🎂 Ages {openBook.ageRange}</span>
              <span className="detail-chip">📄 {openBook.pages} pages</span>
              <span className="detail-chip">★ {openBook.rating}</span>
              <span className={`detail-chip diff-${openBook.difficulty}`}>{openBook.difficulty}</span>
            </div>
            <p className="book-detail-description">{openBook.description}</p>

            {openProgress?.completed ? (
              <div className="book-detail-finished">
                🎉 You finished this book! Great job!
              </div>
            ) : (
              <div className="book-detail-tracker">
                <label htmlFor="page-slider" className="tracker-label">
                  I'm on page <strong>{page}</strong> of {openBook.pages}
                </label>
                <input
                  id="page-slider"
                  type="range"
                  min={0}
                  max={openBook.pages}
                  value={page}
                  onChange={(e) => setPage(Number(e.target.value))}
                  className="page-slider"
                />
                <div className="tracker-actions">
                  <button className="btn-primary" onClick={savePage}>
                    💾 Save my page
                  </button>
                  <button className="btn-secondary" onClick={finishBook}>
                    🏁 I finished this book!
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default LibraryScreen
