import { Link } from 'react-router-dom'

function Testfile() {
  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <span style={styles.eyebrow}>CITC · PLAYGROUND</span>
        <h1 style={styles.title}>A space to try something new.</h1>
        <p style={styles.copy}>
          This is the test page. Use it to explore ideas and build something useful.
        </p>
        <Link to="/" style={styles.link}>← Back to the image tools</Link>
      </section>
    </main>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    padding: '32px 20px',
    background: 'radial-gradient(circle at 20% 20%, #e8eaff 0, transparent 35%), #f7f8fc',
    color: '#171a2b',
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
  },
  card: {
    width: 'min(100%, 680px)',
    padding: 'clamp(28px, 7vw, 64px)',
    border: '1px solid #e7e8f0',
    borderRadius: 24,
    background: '#fff',
    boxShadow: '0 24px 70px rgba(36, 42, 84, 0.08)',
  },
  eyebrow: { color: '#6558d3', fontSize: 12, fontWeight: 700, letterSpacing: '0.14em' },
  title: { margin: '18px 0 12px', fontSize: 'clamp(36px, 7vw, 58px)', lineHeight: 1.05, letterSpacing: '-0.05em' },
  copy: { maxWidth: 460, margin: '0 0 30px', color: '#666b7c', fontSize: 17, lineHeight: 1.7 },
  link: { color: '#5146c8', fontWeight: 650, textDecoration: 'none' },
}

export default Testfile
