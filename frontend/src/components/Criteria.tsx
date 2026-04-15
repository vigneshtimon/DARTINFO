import React, { useState } from 'react';
import { AppData } from '../App';

interface Props {
  appData: AppData;
  saveData: (data: AppData) => void;
  setActiveTab: (tab: string) => void;
}

const Criteria: React.FC<Props> = ({ appData, saveData, setActiveTab }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [weight, setWeight] = useState('');

  const handleAdd = () => {
    setEditingId('');
    setName('');
    setDescription('');
    setWeight('');
    setShowModal(true);
  };

  const handleEdit = (criterion: AppData['criteria'][0]) => {
    setEditingId(criterion.id);
    setName(criterion.name);
    setDescription(criterion.description);
    setWeight(criterion.weight ? criterion.weight.toString() : '0');
    setShowModal(true);
  };

  const handleSave = () => {
    if (!name || !weight) {
      alert('Please fill in criterion name and weight');
      return;
    }

    const weightNum = parseInt(weight);
    if (weightNum < 1 || weightNum > 100) {
      alert('Weight must be between 1 and 100');
      return;
    }

    const newCriterion = {
      id: editingId || Date.now().toString(),
      name,
      description,
      weight: weightNum
    };

    let newCriteria;
    if (editingId) {
      newCriteria = appData.criteria.map(c => c.id === editingId ? newCriterion : c);
    } else {
      newCriteria = [...appData.criteria, newCriterion];
    }

    saveData({ ...appData, criteria: newCriteria });
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this criterion?')) {
      const newCriteria = appData.criteria.filter(c => c.id !== id);
      saveData({ ...appData, criteria: newCriteria });
    }
  };

  const getTotalWeight = () => {
    return appData.criteria.reduce((sum, c) => sum + c.weight, 0);
  };

  const handleNext = () => {
    if (appData.criteria.length === 0) {
      alert('Please add at least one criterion');
      return;
    }
    setActiveTab('alternatives');
  };

  return (
    <>
      <div className="card mt-3">
        <div className="card-header">
          <i className="bi bi-list-check"></i> Evaluation Criteria
        </div>
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Criteria List</h5>
            <button className="btn btn-primary" onClick={handleAdd}>
              <i className="bi bi-plus"></i> Add Criterion
            </button>
          </div>
          
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Weight %</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appData.criteria.map(criterion => (
                  <tr key={criterion.id}>
                    <td>{criterion.name}</td>
                    <td>{criterion.description}</td>
                    <td><strong>{criterion.weight}%</strong></td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => handleEdit(criterion)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(criterion.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
                {appData.criteria.length > 0 && (
                  <tr className="table-light">
                    <td colSpan={2}><strong>Total Weight</strong></td>
                    <td><strong>{getTotalWeight()}%</strong></td>
                    <td></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="tab-navigation">
            <button className="btn btn-secondary" onClick={() => setActiveTab('setup')}>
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
                <h5 className="modal-title">Add/Edit Criterion</h5>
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
                <div className="mb-3">
                  <label className="form-label">Weight % *</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    max="100"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    required
                  />
                  <small className="form-text text-muted">Weight percentage for reference (not used in score calculations)</small>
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

export default Criteria;
