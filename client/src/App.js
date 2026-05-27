import { useState, useEffect, useRef } from 'react';
import './App.css';

const CATEGORIES = ['All', 'Tech', 'Life', 'Gaming', 'Science', 'Other'];

function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Tech');
  const [selectedPost, setSelectedPost] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [likes, setLikes] = useState({});
  const [showForm, setShowForm] = useState(false);
  const spotlightRef = useRef(null);

  useEffect(() => { fetchPosts(); }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (spotlightRef.current) {
        spotlightRef.current.style.left = e.clientX + 'px';
        spotlightRef.current.style.top = e.clientY + 'px';
      }
      // Card hover effect
      document.querySelectorAll('.post-card').forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mouse-x', x + '%');
        card.style.setProperty('--mouse-y', y + '%');
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('http://localhost:5000/posts');
      const data = await res.json();
      setPosts(data);
    } catch (e) { console.error(e); }
  };

  const createPost = async () => {
    if (!title || !content || !author) return alert('Popuni sva polja!');
    await fetch('http://localhost:5000/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content: `[${category}] ${content}`, author })
    });
    setTitle(''); setContent(''); setAuthor('');
    setShowForm(false);
    fetchPosts();
  };

  const deletePost = async (id) => {
    await fetch(`http://localhost:5000/posts/${id}`, { method: 'DELETE' });
    setSelectedPost(null);
    fetchPosts();
  };

  const toggleLike = (id, e) => {
    e.stopPropagation();
    setLikes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getCategory = (content) => {
    const match = content.match(/^\[(\w+)\]/);
    return match ? match[1] : 'Other';
  };

  const getContent = (content) => content.replace(/^\[\w+\]\s*/, '');

  const filtered = posts.filter(post => {
    const cat = getCategory(post.content);
    const matchCat = activeCategory === 'All' || cat === activeCategory;
    const matchSearch = post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.author.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="app">
      <div className="spotlight" ref={spotlightRef} />

      <header>
        <div className="header-content">
          <h1>✍️ DevBlog</h1>
          <button className="new-post-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Close' : '+ New Post'}
          </button>
        </div>
        <div className="header-inner">
          <div className="search-bar">
            <input
              placeholder="🔍 Search posts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="categories">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`cat-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >{cat}</button>
            ))}
          </div>
        </div>
      </header>

      {showForm && (
        <div className="form-overlay" onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <div className="form-modal">
            <h2>✍️ New Post</h2>
            <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
            <input placeholder="Author" value={author} onChange={e => setAuthor(e.target.value)} />
            <select value={category} onChange={e => setCategory(e.target.value)}>
              {CATEGORIES.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <textarea placeholder="Write your post..." value={content} onChange={e => setContent(e.target.value)} />
            <div className="form-buttons">
              <button className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
              <button onClick={createPost}>Publish 🚀</button>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        {selectedPost ? (
          <div className="post-detail">
            <button className="back-btn" onClick={() => setSelectedPost(null)}>← Back</button>
            <span className={`badge badge-${getCategory(selectedPost.content).toLowerCase()}`}>
              {getCategory(selectedPost.content)}
            </span>
            <h2>{selectedPost.title}</h2>
            <p className="meta">✍️ {selectedPost.author} · 📅 {new Date(selectedPost.created_at).toLocaleDateString()}</p>
            <p className="post-content">{getContent(selectedPost.content)}</p>
            <div className="detail-actions">
              <button className="like-btn-big" onClick={(e) => toggleLike(selectedPost.id, e)}>
                {likes[selectedPost.id] ? '❤️ Liked' : '🤍 Like'}
              </button>
              <button className="delete-btn" onClick={() => deletePost(selectedPost.id)}>🗑️ Delete</button>
            </div>
          </div>
        ) : (
          <div className="posts-grid">
            {filtered.length === 0 && (
              <div className="empty">😕 No posts found</div>
            )}
            {filtered.map(post => (
              <div className="post-card" key={post.id} onClick={() => setSelectedPost(post)}>
                <div className="card-top">
                  <span className={`badge badge-${getCategory(post.content).toLowerCase()}`}>
                    {getCategory(post.content)}
                  </span>
                  <button className="like-btn" onClick={(e) => toggleLike(post.id, e)}>
                    {likes[post.id] ? '❤️' : '🤍'}
                  </button>
                </div>
                <h3>{post.title}</h3>
                <p className="preview">{getContent(post.content).substring(0, 120)}...</p>
                <div className="card-footer">
                  <span>✍️ {post.author}</span>
                  <span>📅 {new Date(post.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;