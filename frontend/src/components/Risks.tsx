import React, { useState } from 'react';
import { AppData } from '../App';

interface Props {
  appData: AppData;
  saveData: (data: AppData) => void;
  setActiveTab: (tab: string) => void;
}

const Risks: React.FC<Props> = ({ appData, saveData, setActiveTab }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [description, setDescription] = useState('');
  const [probability, setProbability] = useState('');
  const [impact, setImpact] = useState('');

  const getScore = (alternativeId: string, criterionId: string): number => {
    const scoreKey = `${alternativeId}_${criterionId}`;
    const score = appData.scores[scoreKey];
    
    if (score && !isNaN(parseFloat(score))) {
      return parseFloat(score);
    }
    return 0;
  };

  const calculateTotal = (alternativeId: string): number => {
    let total = 0;
    appData.criteria.forEach(criterion => {
      total += getScore(alternativeId, criterion.id);
    });
    return total;
  };

  const getTopTwoAlternatives = () => {
    return appData.alternatives
      .map(alt => ({
        ...alt,
        totalScore: calculateTotal(alt.id)
      }))
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 2);
  };

  const topTwo = getTopTwoAlternatives();

  const handleAdd = () => {
    setEditingId('');
    setDescription('');
    setProbability('');
    setImpact('');
    setShowModal(true);
  };

  const handleEdit = (risk: AppData['risks'][0]) => {
    setEditingId(risk.id);
    setDescription(risk.description);
    setProbability(risk.probability.toString());
    setImpact(risk.impact.toString());
    setShowModal(true);
  };

  const handleSave = () => {
    if (!description || !probability || !impact) {
      alert('Please fill in all required fields');
      return;
    }

    const prob = parseInt(probability);
    const imp = parseInt(impact);
    
    const newRisk = {
      id: editingId || Date.now().toString(),
      description,
      probability: prob,
      impact: imp,
      exposure: prob * imp
    };

    let newRisks;
    if (editingId) {
      newRisks = appData.risks.map(r => r.id === editingId ? newRisk : r);
    } else {
      newRisks = [...appData.risks, newRisk];
    }

    saveData({ ...appData, risks: newRisks });
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this risk?')) {
      const newRisks = appData.risks.filter(r => r.id !== id);
      saveData({ ...appData, risks: newRisks });
    }
  };

  const getProbabilityLabel = (prob: number): string => {
    const labels = ['', 'Very Low', 'Low', 'Medium', 'High', 'Very High'];
    return labels[prob] || '';
  };

  const getImpactLabel = (impact: number): string => {
    const labels = ['', 'Minimal', 'Minor', 'Moderate', 'Major', 'Critical'];
    return labels[impact] || '';
  };

  const getRiskLevel = (exposure: number): string => {
    if (exposure <= 5) return 'Low';
    if (exposure <= 10) return 'Medium';
    if (exposure <= 15) return 'High';
    return 'Critical';
  };

  const getRiskClass = (exposure: number): string => {
    if (exposure <= 5) return 'risk-low';
    if (exposure <= 10) return 'risk-medium';
    if (exposure <= 15) return 'risk-high';
    return 'risk-critical';
  };

  const getRisksInCell = (probability: number, impact: number) => {
    return appData.risks.filter(risk => 
      risk.probability === probability && risk.impact === impact
    );
  };

  const handleCellClick = (probability: number, impact: number) => {
    const existingRisks = getRisksInCell(probability, impact);
    
    if (existingRisks.length > 0) {
      // Show existing risks in the cell
      const riskList = existingRisks.map((r, idx) => `${idx + 1}. ${r.description}`).join('\n');
      const message = `This cell already has ${existingRisks.length} risk(s):\n\n${riskList}\n\nClick OK to add another risk, or Cancel to close.`;
      
      if (window.confirm(message)) {
        // User wants to add another risk
        setProbability(probability.toString());
        setImpact(impact.toString());
        setDescription('');
        setEditingId('');
        setShowModal(true);
      }
    } else {
      // No existing risks, open modal directly
      setProbability(probability.toString());
      setImpact(impact.toString());
      setDescription('');
      setEditingId('');
      setShowModal(true);
    }
  };

  const renderHeatmap = () => {
    const cells = [];
    
    // Corner cell with better labeling
    cells.push(
      <div key="corner" className="risk-label risk-corner">
        <div style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>
          <div>Impact</div>
          <div>↓</div>
          <div style={{ marginTop: '5px' }}>Probability →</div>
        </div>
      </div>
    );
    
    // Probability labels (X-axis) with better descriptions
    const probLabels = [
      { num: '', label: '' },
      { num: '1', label: 'Very Low' },
      { num: '2', label: 'Low' },
      { num: '3', label: 'Medium' },
      { num: '4', label: 'High' },
      { num: '5', label: 'Very High' }
    ];
    
    probLabels.forEach((item, index) => {
      if (index === 0) {
        cells.push(<div key={`prob-${index}`} className="risk-label"></div>);
      } else {
        cells.push(
          <div key={`prob-${index}`} className="risk-label risk-axis-label">
            <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>{item.num}</div>
            <div style={{ fontSize: '0.65rem', marginTop: '2px' }}>{item.label}</div>
          </div>
        );
      }
    });
    
    // Impact labels and cells (Y-axis)
    const impactLabels = [
      { num: 5, label: 'Critical' },
      { num: 4, label: 'Major' },
      { num: 3, label: 'Moderate' },
      { num: 2, label: 'Minor' },
      { num: 1, label: 'Minimal' }
    ];
    
    impactLabels.forEach(({ num: impact, label: impactLabel }) => {
      // Impact label
      cells.push(
        <div key={`impact-${impact}`} className="risk-label risk-axis-label">
          <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>{impact}</div>
          <div style={{ fontSize: '0.65rem', marginTop: '2px' }}>{impactLabel}</div>
        </div>
      );
      
      // Risk cells for this impact level
      for (let probability = 1; probability <= 5; probability++) {
        const exposure = probability * impact;
        const risksInCell = getRisksInCell(probability, impact);
        const riskCount = risksInCell.length;
        const riskLevel = getRiskLevel(exposure);
        
        cells.push(
          <div
            key={`cell-${probability}-${impact}`}
            className={`risk-cell ${getRiskClass(exposure)} ${riskCount > 0 ? 'has-risks' : ''}`}
            onClick={() => handleCellClick(probability, impact)}
            title={`Click to add risk\nProbability: ${probability} (${getProbabilityLabel(probability)})\nImpact: ${impact} (${getImpactLabel(impact)})\nExposure Score: ${exposure}\nRisk Level: ${riskLevel}${riskCount > 0 ? `\n${riskCount} risk(s) in this cell` : ''}`}
          >
            {riskCount > 0 && <div className="risk-indicator-dot"></div>}
            <div className="risk-cell-content">
              <div className="exposure-score">{exposure}</div>
              <div className="risk-level-label">{riskLevel}</div>
            </div>
          </div>
        );
      }
    });
    
    return cells;
  };

  return (
    <>
      <div className="card mt-3">
        <div className="card-header">
          <i className="bi bi-exclamation-triangle"></i> Risk Assessment
        </div>
        <div className="card-body">
          {topTwo.length > 0 && (
            <>
              <h5 className="mb-3">Top Ranked Alternatives</h5>
              <div className="row mb-4">
                {topTwo.map((alt, index) => (
                  <div key={alt.id} className="col-md-6">
                    <div className={`alert ${index === 0 ? 'alert-success' : 'alert-info'}`}>
                      <div className="d-flex align-items-center">
                        <i className={`bi ${index === 0 ? 'bi-trophy-fill' : 'bi-award'} me-2`} style={{ fontSize: '1.5rem' }}></i>
                        <div>
                          <strong>Rank #{index + 1}: {alt.name}</strong><br />
                          <small>Total Score: {alt.totalScore.toFixed(2)}</small>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <hr className="my-4" />
            </>
          )}
          
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Risk Register</h5>
            <button className="btn btn-primary" onClick={handleAdd}>
              <i className="bi bi-plus"></i> Add Risk
            </button>
          </div>
          
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Probability (1-5)</th>
                  <th>Impact (1-5)</th>
                  <th>Exposure</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appData.risks.map(risk => (
                  <tr key={risk.id}>
                    <td>{risk.description}</td>
                    <td>{risk.probability}</td>
                    <td>{risk.impact}</td>
                    <td>{risk.exposure}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => handleEdit(risk)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(risk.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <h5 className="mb-3">
            Interactive Risk Heatmap
          </h5>
          <div className="alert alert-info">
            <i className="bi bi-info-circle me-2"></i>
            <strong>How to use:</strong> Click any cell to quickly add a risk with that probability and impact. 
            Cells with existing risks show a badge with the count. Hover over cells for detailed information.
          </div>
          <div className="risk-heatmap">
            {renderHeatmap()}
          </div>
          
          <div className="risk-legend">
            <div className="legend-item">
              <div className="legend-color risk-low"></div>
              <span>Low (1-5)</span>
            </div>
            <div className="legend-item">
              <div className="legend-color risk-medium"></div>
              <span>Medium (6-10)</span>
            </div>
            <div className="legend-item">
              <div className="legend-color risk-high"></div>
              <span>High (11-15)</span>
            </div>
            <div className="legend-item">
              <div className="legend-color risk-critical"></div>
              <span>Critical (16-25)</span>
            </div>
          </div>
          
          <div className="tab-navigation">
            <button className="btn btn-secondary" onClick={() => setActiveTab('alternatives')}>
              <i className="bi bi-arrow-left"></i> Previous
            </button>
            <button className="btn btn-primary float-end" onClick={() => setActiveTab('recommendation')}>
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
                <h5 className="modal-title">Add/Edit Risk</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Description *</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Probability (1-5) *</label>
                    <select
                      className="form-select"
                      value={probability}
                      onChange={(e) => setProbability(e.target.value)}
                      required
                    >
                      <option value="">Select probability</option>
                      <option value="1">1 - Very Low</option>
                      <option value="2">2 - Low</option>
                      <option value="3">3 - Medium</option>
                      <option value="4">4 - High</option>
                      <option value="5">5 - Very High</option>
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Impact (1-5) *</label>
                    <select
                      className="form-select"
                      value={impact}
                      onChange={(e) => setImpact(e.target.value)}
                      required
                    >
                      <option value="">Select impact</option>
                      <option value="1">1 - Minimal</option>
                      <option value="2">2 - Minor</option>
                      <option value="3">3 - Moderate</option>
                      <option value="4">4 - Major</option>
                      <option value="5">5 - Critical</option>
                    </select>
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

export default Risks;
