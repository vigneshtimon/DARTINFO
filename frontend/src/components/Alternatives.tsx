import React, { useState } from 'react';
import { AppData } from '../App';

interface Props {
  appData: AppData;
  saveData: (data: AppData) => void;
  setActiveTab: (tab: string) => void;
}

const Alternatives: React.FC<Props> = ({ appData, saveData, setActiveTab }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [timeline, setTimeline] = useState('');

  const handleAdd = () => {
    setEditingId('');
    setName('');
    setDescription('');
    setCost('');
    setTimeline('');
    setShowModal(true);
  };

  const handleEdit = (alternative: AppData['alternatives'][0]) => {
    setEditingId(alternative.id);
    setName(alternative.name);
    setDescription(alternative.description);
    setCost(alternative.cost);
    setTimeline(alternative.timeline);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!name) {
      alert('Please enter a name');
      return;
    }

    const newAlternative = {
      id: editingId || Date.now().toString(),
      name,
      description,
      cost,
      timeline
    };

    let newAlternatives;
    if (editingId) {
      newAlternatives = appData.alternatives.map(a => a.id === editingId ? newAlternative : a);
    } else {
      newAlternatives = [...appData.alternatives, newAlternative];
      
      // Initialize scores for new alternative
      const newScores = { ...appData.scores };
      appData.criteria.forEach(criterion => {
        const scoreKey = `${newAlternative.id}_${criterion.id}`;
        if (!newScores[scoreKey]) {
          newScores[scoreKey] = '';
        }
      });
      saveData({ ...appData, alternatives: newAlternatives, scores: newScores });
      setShowModal(false);
      return;
    }

    saveData({ ...appData, alternatives: newAlternatives });
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this alternative?')) {
      const newAlternatives = appData.alternatives.filter(a => a.id !== id);
      
      // Clean up scores
      const newScores = { ...appData.scores };
      Object.keys(newScores).forEach(key => {
        if (key.startsWith(id + '_')) {
          delete newScores[key];
        }
      });
      
      saveData({ ...appData, alternatives: newAlternatives, scores: newScores });
    }
  };

  const varianceOptions = [
    { value: '', label: 'Select...' },
    { value: '9', label: '9 - Exceeds' },
    { value: '3', label: '3 - Meets' },
    { value: '1', label: '1 - Somewhat Meets' },
    { value: '1', label: '1 - Almost Meets' },
    { value: '0', label: '0 - Does Not Meet' }
  ];

  const updateScore = (alternativeId: string, criterionId: string, score: string) => {
    const scoreKey = `${alternativeId}_${criterionId}`;
    const newScores = { ...appData.scores, [scoreKey]: score };
    saveData({ ...appData, scores: newScores });
  };

  const getScore = (alternativeId: string, criterionId: string): string => {
    const scoreKey = `${alternativeId}_${criterionId}`;
    return appData.scores[scoreKey] || '';
  };

  const calculateTotal = (alternativeId: string): number => {
    let total = 0;
    appData.criteria.forEach(criterion => {
      const scoreKey = `${alternativeId}_${criterion.id}`;
      const score = appData.scores[scoreKey];
      if (score && !isNaN(parseFloat(score))) {
        total += parseFloat(score);
      }
    });
    return total;
  };

  const getRanks = () => {
    const scores = appData.alternatives.map(alt => ({
      id: alt.id,
      total: calculateTotal(alt.id)
    }));
    
    return scores.sort((a, b) => b.total - a.total);
  };

  const handleNext = () => {
    if (appData.alternatives.length < 2) {
      alert('Please add at least two alternatives');
      return;
    }
    setActiveTab('risks');
  };

  const rankedAlternatives = getRanks();

  return (
    <>
      <div className="card mt-3">
        <div className="card-header">
          <i className="bi bi-diagram-2"></i> Alternatives & Scoring
        </div>
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Alternatives</h5>
            <button className="btn btn-primary" onClick={handleAdd}>
              <i className="bi bi-plus"></i> Add Alternative
            </button>
          </div>
          
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Cost</th>
                  <th>Timeline</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appData.alternatives.map(alternative => (
                  <tr key={alternative.id}>
                    <td>{alternative.name}</td>
                    <td>{alternative.description}</td>
                    <td>{alternative.cost}</td>
                    <td>{alternative.timeline}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => handleEdit(alternative)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(alternative.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <hr className="my-4" />
          
          <h5 className="mb-3">Scoring Matrix</h5>
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Alternative</th>
                  {appData.criteria.map(criterion => (
                    <th key={criterion.id}>
                      {criterion.name}
                    </th>
                  ))}
                  <th>Total</th>
                  <th>Rank</th>
                </tr>
              </thead>
              <tbody>
                {appData.alternatives.map(alternative => {
                  const rank = rankedAlternatives.findIndex(r => r.id === alternative.id) + 1;
                  const isTopRank = rank === 1;
                  
                  return (
                    <tr key={alternative.id} className={isTopRank ? 'rank-1' : ''}>
                      <td><strong>{alternative.name}</strong></td>
                      {appData.criteria.map(criterion => {
                        const score = getScore(alternative.id, criterion.id);
                        
                        return (
                          <td key={criterion.id}>
                            <select
                              className="form-select form-select-sm scoring-input"
                              value={score}
                              onChange={(e) => updateScore(alternative.id, criterion.id, e.target.value)}
                            >
                              {varianceOptions.map((option, idx) => (
                                <option key={idx} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </td>
                        );
                      })}
                      <td><strong>{calculateTotal(alternative.id)}</strong></td>
                      <td>{rank}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div className="tab-navigation">
            <button className="btn btn-secondary" onClick={() => setActiveTab('criteria')}>
              <i className="bi bi-arrow-left"></i> Previous
            </button>
            <button className="btn btn-primary float-end" onClick={handleNext}>
              Next <i className="bi bi-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add/Edit Alternative</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Cost</label>
                    <input
                      type="text"
                      className="form-control"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Timeline</label>
                    <input
                      type="text"
                      className="form-control"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="button" className="btn btn-primary" onClick={handleSave}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Alternatives;
