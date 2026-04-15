import React, { useState, useEffect } from 'react';

interface Criterion {
  id: number;
  description: string;
  rank: number;
}

const SolutionCriteria: React.FC = () => {
  const [criteria, setCriteria] = useState<Criterion[]>([
    { id: 1, description: '', rank: 0 }
  ]);

  useEffect(() => {
    const savedData = localStorage.getItem('darCriteriaData');
    if (savedData) {
      setCriteria(JSON.parse(savedData));
    }
  }, []);

  const handleAddCriteria = () => {
    const newId = criteria.length > 0 ? Math.max(...criteria.map(c => c.id)) + 1 : 1;
    setCriteria([...criteria, { id: newId, description: '', rank: 0 }]);
  };

  const handleRemoveCriteria = (id: number) => {
    if (criteria.length > 1) {
      setCriteria(criteria.filter(c => c.id !== id));
    }
  };

  const handleCriteriaChange = (id: number, field: keyof Criterion, value: string | number) => {
    setCriteria(criteria.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  const handleSave = () => {
    localStorage.setItem('darCriteriaData', JSON.stringify(criteria));
    alert('Solution Criteria saved successfully!');
  };

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">Solution Criteria</h5>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-bordered">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>#</th>
                <th>Brief Criteria Description</th>
                <th style={{ width: '150px' }}>Importance/Rank (0-9)</th>
                <th style={{ width: '100px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {criteria.map((criterion, index) => (
                <tr key={criterion.id}>
                  <td>{index + 1}</td>
                  <td>
                    <input
                      type="text"
                      className="form-control"
                      value={criterion.description}
                      onChange={(e) => handleCriteriaChange(criterion.id, 'description', e.target.value)}
                      placeholder="Enter criteria description"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      max="9"
                      value={criterion.rank}
                      onChange={(e) => handleCriteriaChange(criterion.id, 'rank', parseInt(e.target.value) || 0)}
                    />
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleRemoveCriteria(criterion.id)}
                      disabled={criteria.length === 1}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="d-flex justify-content-between mt-3">
          <button className="btn btn-secondary" onClick={handleAddCriteria}>
            <i className="bi bi-plus-circle me-2"></i>ADD CRITERIA
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            <i className="bi bi-save me-2"></i>SAVE
          </button>
        </div>
      </div>
    </div>
  );
};

export default SolutionCriteria;
