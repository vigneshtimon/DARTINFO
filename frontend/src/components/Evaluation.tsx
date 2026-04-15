import React, { useState, useEffect } from 'react';

interface Criterion {
  id: number;
  description: string;
  rank: number;
}

interface Alternative {
  id: number;
  name: string;
  benefits: string;
  challenges: string;
}

interface Score {
  [key: string]: number;
}

const Evaluation: React.FC = () => {
  const [criteria, setCriteria] = useState<Criterion[]>([]);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [scores, setScores] = useState<Score>({});

  useEffect(() => {
    const criteriaData = localStorage.getItem('darCriteriaData');
    const alternativesData = localStorage.getItem('darAlternativesData');
    const scoresData = localStorage.getItem('darScoresData');

    if (criteriaData) setCriteria(JSON.parse(criteriaData));
    if (alternativesData) setAlternatives(JSON.parse(alternativesData));
    if (scoresData) setScores(JSON.parse(scoresData));
  }, []);

  const handleScoreChange = (criteriaId: number, altId: number, value: number) => {
    const key = `${criteriaId}_${altId}`;
    setScores({ ...scores, [key]: value });
  };

  const getScore = (criteriaId: number, altId: number): number => {
    const key = `${criteriaId}_${altId}`;
    return scores[key] || 0;
  };

  const getWeightedScore = (criteriaId: number, altId: number): number => {
    const criterion = criteria.find(c => c.id === criteriaId);
    const score = getScore(criteriaId, altId);
    return criterion ? score * criterion.rank : 0;
  };

  const getTotalScore = (altId: number): number => {
    return criteria.reduce((total, criterion) => {
      return total + getWeightedScore(criterion.id, altId);
    }, 0);
  };

  const getRankedAlternatives = () => {
    return alternatives
      .map(alt => ({
        ...alt,
        totalScore: getTotalScore(alt.id)
      }))
      .sort((a, b) => b.totalScore - a.totalScore);
  };

  const handleSave = () => {
    localStorage.setItem('darScoresData', JSON.stringify(scores));
    alert('Evaluation scores saved successfully!');
  };

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">Evaluation</h5>
      </div>
      <div className="card-body">
        <div className="mb-3">
          <p className="fw-bold">Evaluation Method: 1. Ranking (0-9)</p>
        </div>

        {criteria.length === 0 || alternatives.length === 0 ? (
          <div className="alert alert-warning">
            <i className="bi bi-exclamation-triangle me-2"></i>
            Please complete Solution Criteria and Alternative Solutions first
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th>Solution Criteria</th>
                    <th style={{ width: '80px' }}>Rank</th>
                    {alternatives.map(alt => (
                      <React.Fragment key={alt.id}>
                        <th style={{ width: '100px', backgroundColor: '#FFFF00' }}>
                          {alt.name || `Alt ${alt.id}`} Score
                        </th>
                        <th style={{ width: '100px' }}>
                          {alt.name || `Alt ${alt.id}`} Weighted
                        </th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {criteria.map(criterion => (
                    <tr key={criterion.id}>
                      <td>{criterion.description}</td>
                      <td className="text-center fw-bold">{criterion.rank}</td>
                      {alternatives.map(alt => (
                        <React.Fragment key={alt.id}>
                          <td style={{ backgroundColor: '#FFFF00' }}>
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              min="0"
                              max="9"
                              value={getScore(criterion.id, alt.id)}
                              onChange={(e) => handleScoreChange(criterion.id, alt.id, parseInt(e.target.value) || 0)}
                              style={{ backgroundColor: '#FFFF00', border: '1px solid #D9D9D9' }}
                            />
                          </td>
                          <td className="text-center fw-bold">
                            {getWeightedScore(criterion.id, alt.id)}
                          </td>
                        </React.Fragment>
                      ))}
                    </tr>
                  ))}
                  <tr className="table-secondary">
                    <td colSpan={2} className="fw-bold">TOTAL</td>
                    {alternatives.map(alt => (
                      <React.Fragment key={alt.id}>
                        <td className="text-center fw-bold" style={{ fontSize: '1.1rem' }}>
                          {getTotalScore(alt.id)}
                        </td>
                        <td></td>
                      </React.Fragment>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4">
              <h6 className="fw-bold">Rankings:</h6>
              <table className="table table-sm table-bordered">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Alternative</th>
                    <th>Total Score</th>
                  </tr>
                </thead>
                <tbody>
                  {getRankedAlternatives().map((alt, index) => (
                    <tr key={alt.id} className={index === 0 ? 'table-success' : ''}>
                      <td className="fw-bold">#{index + 1}</td>
                      <td>{alt.name || `Alternative ${alt.id}`}</td>
                      <td className="fw-bold">{alt.totalScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="text-end mt-3">
              <button className="btn btn-primary" onClick={handleSave}>
                <i className="bi bi-save me-2"></i>SAVE EVALUATION
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Evaluation;
