import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [article, setArticle] = useState(null);
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreurAI, setErreurAI] = useState('');

  useEffect(() => {
    api.get(`/articles/${id}`).then((res) => setArticle(res.data)).catch(() => {});
  }, [id]);

  const handleResumer = async () => {
    try {
      setErreurAI('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.titre, contenu: article.contenu });
      setSynthese(res.data); // { points: [string, string, string], tempsLecture: number }
    } catch (err) {
      setErreurAI(err.response?.data?.message || 'Erreur lors de la synthese Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/articles/${id}`);
      navigate('/articles');
    } catch (err) {
      console.error('Suppression impossible :', err.response?.data?.message || err.message);
    }
  };

  if (!article) return <p style={{ padding: '30px' }}>Chargement...</p>;

  return (
    <article style={{ background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="badge">{article.categorie}</span>
        {user && (
          <button onClick={handleDelete} style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            Supprimer (JWT)
          </button>
        )}
      </div>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.titre}</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>Par <strong>{article.auteur}</strong></p>

      {user && (
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', padding: '14px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ color: '#065f46' }}>Synthese Express par Gemini</strong>
            <button
              type="button"
              onClick={handleResumer}
              disabled={loadingAI}
              style={{ background: '#059669', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: loadingAI ? 'wait' : 'pointer', fontWeight: 'bold', opacity: loadingAI ? 0.7 : 1 }}
            >
              {loadingAI ? 'Analyse en cours...' : 'Resumer en 3 points cles'}
            </button>
          </div>
          {erreurAI && <p style={{ color: '#b91c1c', marginTop: '8px' }}>{erreurAI}</p>}
          {synthese && (
            <div style={{ marginTop: '10px' }}>
              <p style={{ fontSize: '0.8rem', color: '#047857' }}>Temps de lecture estime : {synthese.tempsLecture} min</p>
              <ul style={{ paddingLeft: '20px', marginTop: '6px' }}>
                {synthese.points.map((pt, i) => <li key={i}>{pt}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      <p style={{ lineHeight: 1.7, whiteSpace: 'pre-line' }}>{article.contenu}</p>
      <div style={{ marginTop: '24px' }}><Link to="/articles">&larr; Retour au catalogue</Link></div>
    </article>
  );
}
