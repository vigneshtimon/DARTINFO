import React, { useState, useEffect } from 'react';

interface Alternative {
  id: number;
  name: string;
  benefits: string;
  challenges: string;
}

const AlternativeSolutions: React.FC = () => {
  const [alternatives, setAlternatives] = useState<Alternative[]>([
    { id: 1, name: '', benefits: '', challenges: '' },
    { id: 2, name: '', benefits: '', challenges: '' }
  ]);

  useEffect(() => {
    const savedData = localStorage.getItem('darAlternativesData');
    if (savedData) {
      setAlternatives(JSON.parse(savedData));
    }
  }, []);

  const handleAddAlternative = () => {
    const newId = alternatives.length > 0 ? Math.max(...alternatives.map(a => a.id)) + 1 : 1;
    setAlternatives([...alternatives, { id: newId, name: '', benefits: '', challenges: '' }]);
  };

  const handleRemoveAlternative = (id: number) => {
    if (alternatives.length > 2) {
      setAlternatives(alternatives.filter(a => a.id !== id));
    }
  };

  const handleAlternativeChange = (id: number, field: keyof Alternative, value: string) => {
    setAlternatives(alternatives.map(a => 
      a.id === id ? { ...a, [field]: value } : a
    ));
  };

  const handleSave = () => {
    if (alternatives.length < 2) {
      alert('At least 2 alternatives are required!');
      return;
    }
    localStorage.setItem('darAlternativesData', JSON.stringify(alternatives));
    alert('Alternative Solutions saved successfully!');
  };

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">Alternative Solutions</h5>
      </div>
      <div className="card-body">
        <div className="mb-3">
          <label className="form-label fw-bold">ALTERNATIVE NAMES:</label>
          <div className="row">
            {alternatives.map((alt, index) => (
              <div className="col-md-3 mb-2" key={alt.id}>
                <label className="form-label">Alt {index + 1}:</label>
                <input
                  type="text"
                  className="form-control"
                  value={alt.name}
                  onChange={(e) => handleAlternativeChange(alt.id, 'name', e.target.value)}
                  placeholder={`Alternative ${index + 1}`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label fw-bold">ALTERNATIVES TABLE:</label>
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th style={{ width: '50px' }}>Alternative</th>
                  <th>Benefits</th>
                  <th>Challenges</th>
                  <th style={{ width: '100px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {alternatives.map((alt, index) => (
                  <tr key={alt.id}>
                    <td>{index + 1}</td>
                    <td>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={alt.benefits}
                        onChange={(e) => handleAlternativeChange(alt.id, 'benefits', e.target.value)}
                        placeholder="Enter benefits"
                      />
                    </td>
                    <td>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={alt.challenges}
                        onChange={(e) => handleAlternativeChange(alt.id, 'challenges', e.target.value)}
                        placeholder="Enter challenges"
                      />
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleRemoveAlternative(alt.id)}
                        disabled={alternatives.length <= 2}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {alternatives.length < 2 && (
          <div className="alert alert-warning">
            <i className="bi bi-exclamation-triangle me-2"></i>
            At least 2 alternatives are required
          </div>
        )}

        <div className="d-flex justify-content-between mt-3">
          <button className="btn btn-secondary" onClick={handleAddAlternative}>
            <i className="bi bi-plus-circle me-2"></i>ADD ALTERNATIVE
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            <i className="bi bi-save me-2"></i>SAVE
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlternativeSolutions;
