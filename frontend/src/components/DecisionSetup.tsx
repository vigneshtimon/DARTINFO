import React, { useState, useEffect } from 'react';
import { AppData } from '../App';

interface Props {
  appData: AppData;
  saveData: (data: AppData) => void;
  setActiveTab: (tab: string) => void;
}

const DecisionSetup: React.FC<Props> = ({ appData, saveData, setActiveTab }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [owner, setOwner] = useState('');
  const [team, setTeam] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [methodology, setMethodology] = useState('Weighted Ranking');
  const [considerations, setConsiderations] = useState('');
  const [titleValid, setTitleValid] = useState(true);

  useEffect(() => {
    if (appData.setup.title) {
      setTitle(appData.setup.title);
      setDescription(appData.setup.description);
      setOwner(appData.setup.owner);
      setTeam(appData.setup.team || '');
      setDate(appData.setup.date || new Date().toISOString().split('T')[0]);
      setMethodology(appData.setup.methodology || 'Weighted Ranking');
      setConsiderations(appData.setup.considerations || '');
    }
  }, [appData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setTitleValid(false);
      return;
    }
    
    setTitleValid(true);
    const newData = {
      ...appData,
      setup: {
        title,
        description,
        owner,
        team,
        date,
        methodology,
        considerations,
        scoringScale: '1-5'
      }
    };
    saveData(newData);
    setActiveTab('criteria');
  };

  return (
    <div className="card mt-3">
      <div className="card-header">
        <i className="bi bi-gear"></i> Decision Setup
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="decisionTitle" className="form-label">Decision Title *</label>
            <input
              type="text"
              className={`form-control ${!titleValid ? 'is-invalid' : titleValid && title ? 'is-valid' : ''}`}
              id="decisionTitle"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setTitleValid(true);
              }}
              required
            />
            {!titleValid && <div className="invalid-feedback">Please enter a decision title</div>}
          </div>
          
          <div className="mb-3">
            <label htmlFor="decisionDescription" className="form-label">Description</label>
            <textarea
              className="form-control"
              id="decisionDescription"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          
          <div className="row">
            <div className="col-md-6 mb-3">
              <label htmlFor="decisionOwner" className="form-label">Decision Owner</label>
              <input
                type="text"
                className="form-control"
                id="decisionOwner"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              />
            </div>
            <div className="col-md-6 mb-3">
              <label htmlFor="decisionTeam" className="form-label">Decision Analysis Team</label>
              <input
                type="text"
                className="form-control"
                id="decisionTeam"
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                placeholder="Team members involved in analysis"
              />
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label htmlFor="decisionDate" className="form-label">Date</label>
              <input
                type="date"
                className="form-control"
                id="decisionDate"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="col-md-6 mb-3">
              <label htmlFor="methodology" className="form-label">Analysis Technique</label>
              <select
                className="form-control"
                id="methodology"
                value={methodology}
                onChange={(e) => setMethodology(e.target.value)}
              >
                <option value="Weighted Ranking">Weighted Ranking</option>
                <option value="Pugh Matrix">Pugh Matrix</option>
                <option value="Cost-Benefit Analysis">Cost-Benefit Analysis</option>
                <option value="Multi-Criteria Decision Analysis">Multi-Criteria Decision Analysis</option>
              </select>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="considerations" className="form-label">Business Analysis Add-ons & Considerations</label>
            <textarea
              className="form-control"
              id="considerations"
              rows={3}
              value={considerations}
              onChange={(e) => setConsiderations(e.target.value)}
              placeholder="Additional factors, constraints, or considerations for this decision"
            />
          </div>
          
          <button type="submit" className="btn btn-primary">
            Save & Next <i className="bi bi-arrow-right"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default DecisionSetup;
