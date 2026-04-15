import React, { useState } from 'react';
import { AppData } from '../App';
import jsPDF from 'jspdf';

interface Props {
  appData: AppData;
  saveData: (data: AppData) => void;
  setActiveTab: (tab: string) => void;
}

const Recommendation: React.FC<Props> = ({ appData, saveData, setActiveTab }) => {
  const [overrideRecommendation, setOverrideRecommendation] = useState(false);
  const [overrideJustification, setOverrideJustification] = useState('');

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

  const getRankedAlternatives = () => {
    return appData.alternatives
      .map(alt => ({
        ...alt,
        totalScore: calculateTotal(alt.id),
        criteriaScores: appData.criteria.map(criterion => ({
          name: criterion.name,
          score: getScore(alt.id, criterion.id)
        }))
      }))
      .sort((a, b) => b.totalScore - a.totalScore);
  };

  const rankedAlternatives = getRankedAlternatives();
  const topAlternative = rankedAlternatives[0];
  const secondAlternative = rankedAlternatives[1];

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text('Decision Analysis Report', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Decision: ${appData.setup.title}`, 20, 35);
    doc.text(`Date: ${appData.setup.date}`, 20, 45);
    doc.text(`Owner: ${appData.setup.owner || 'N/A'}`, 20, 55);
    
    doc.setFontSize(14);
    doc.text('Evaluation Criteria:', 20, 70);
    doc.setFontSize(10);
    let yPos = 80;
    appData.criteria.forEach(criterion => {
      doc.text(`- ${criterion.name}: ${criterion.weight}%`, 25, yPos);
      yPos += 10;
    });
    
    yPos += 10;
    doc.setFontSize(14);
    doc.text('Alternatives Ranking:', 20, yPos);
    yPos += 10;
    
    doc.setFontSize(10);
    rankedAlternatives.forEach((alt, index) => {
      doc.text(`${index + 1}. ${alt.name}: ${alt.totalScore.toFixed(2)}`, 25, yPos);
      yPos += 10;
    });
    
    if (appData.risks.length > 0) {
      yPos += 10;
      doc.setFontSize(14);
      doc.text('Key Risks:', 20, yPos);
      yPos += 10;
      doc.setFontSize(10);
      appData.risks.slice(0, 5).forEach(risk => {
        doc.text(`- ${risk.description} (Exposure: ${risk.exposure})`, 25, yPos);
        yPos += 10;
      });
    }
    
    yPos += 10;
    doc.setFontSize(14);
    doc.text('Recommendation:', 20, yPos);
    yPos += 10;
    doc.setFontSize(10);
    if (topAlternative) {
      doc.text(`Recommended: ${topAlternative.name}`, 25, yPos);
      yPos += 10;
      
      if (overrideRecommendation) {
        doc.text('OVERRIDE: ' + overrideJustification, 25, yPos);
      }
    }
    
    doc.save('decision-analysis-report.pdf');
  };

  return (
    <div className="card mt-3">
      <div className="card-header">
        <i className="bi bi-trophy"></i> Final Recommendation
      </div>
      <div className="card-body">
        {appData.alternatives.length === 0 ? (
          <div className="alert alert-warning">
            <i className="bi bi-exclamation-triangle me-2"></i>
            Please complete previous sections first
          </div>
        ) : (
          <>
            <h5 className="mb-3">Ranked Alternatives</h5>
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Alternative</th>
                    <th>Total Score</th>
                    <th>Key Criteria Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {rankedAlternatives.map((alt, index) => (
                    <tr key={alt.id} className={index === 0 ? 'rank-1' : ''}>
                      <td>{index + 1}</td>
                      <td>{alt.name}</td>
                      <td>{alt.totalScore.toFixed(2)}</td>
                      <td>
                        <small>
                          {alt.criteriaScores
                            .sort((a, b) => b.score - a.score)
                            .slice(0, 2)
                            .map(cs => `${cs.name}: ${cs.score}`)
                            .join(', ')}
                        </small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <h5 className="mb-3 mt-4">Top Recommendations</h5>
            <div className="row">
              {topAlternative && (
                <div className="col-md-6">
                  <div className="alert alert-success">
                    <div className="d-flex align-items-center mb-2">
                      <i className="bi bi-trophy-fill me-2" style={{ fontSize: '1.5rem' }}></i>
                      <strong style={{ fontSize: '1.1rem' }}>1st Choice: {topAlternative.name}</strong>
                    </div>
                    <strong>Total Score:</strong> {topAlternative.totalScore.toFixed(2)}<br />
                    <strong>Description:</strong> {topAlternative.description}<br />
                    {topAlternative.cost && <><strong>Cost:</strong> {topAlternative.cost}<br /></>}
                    {topAlternative.timeline && <><strong>Timeline:</strong> {topAlternative.timeline}</>}
                  </div>
                </div>
              )}
              {secondAlternative && (
                <div className="col-md-6">
                  <div className="alert alert-info">
                    <div className="d-flex align-items-center mb-2">
                      <i className="bi bi-award me-2" style={{ fontSize: '1.5rem' }}></i>
                      <strong style={{ fontSize: '1.1rem' }}>2nd Choice: {secondAlternative.name}</strong>
                    </div>
                    <strong>Total Score:</strong> {secondAlternative.totalScore.toFixed(2)}<br />
                    <strong>Description:</strong> {secondAlternative.description}<br />
                    {secondAlternative.cost && <><strong>Cost:</strong> {secondAlternative.cost}<br /></>}
                    {secondAlternative.timeline && <><strong>Timeline:</strong> {secondAlternative.timeline}</>}
                  </div>
                </div>
              )}
            </div>
            
            <hr className="my-4" />
            
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="overrideRecommendation"
                checked={overrideRecommendation}
                onChange={(e) => setOverrideRecommendation(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="overrideRecommendation">
                Override recommendation
              </label>
            </div>
            
            <div className="mb-3">
              <label htmlFor="overrideJustification" className="form-label">Justification</label>
              <textarea
                className="form-control"
                id="overrideJustification"
                rows={4}
                value={overrideJustification}
                onChange={(e) => setOverrideJustification(e.target.value)}
                disabled={!overrideRecommendation}
                placeholder="Explain why you're overriding the recommendation..."
              />
            </div>
            
            <div className="card bg-light">
              <div className="card-body">
                <h6>Summary</h6>
                <p><strong>Decision:</strong> {appData.setup.title || 'Untitled Decision'}</p>
                <p><strong>Recommended Alternative:</strong> {topAlternative?.name || 'N/A'}</p>
                <p>
                  <strong>Score Difference:</strong>{' '}
                  {secondAlternative
                    ? `${(((topAlternative.totalScore - secondAlternative.totalScore) / secondAlternative.totalScore) * 100).toFixed(1)}% higher than second place`
                    : 'Only one alternative'}
                </p>
              </div>
            </div>
            
            <div className="tab-navigation">
              <button className="btn btn-secondary" onClick={() => setActiveTab('risks')}>
                <i className="bi bi-arrow-left"></i> Previous
              </button>
              <button className="btn btn-success float-end" onClick={exportToPDF}>
                <i className="bi bi-file-pdf"></i> Export PDF
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Recommendation;
