import { useState } from 'react';

const STAGES = ['Just an idea', 'Building MVP', 'Already launched'];
const DESC_MAX = 300;

const EXAMPLE = {
  businessName: 'CampusRide',
  description:
    'An app that lets university students in Lagos book shared rides to and from campus at fixed, cheap prices, with verified student drivers.',
  targetCustomer: 'University students in Lagos who commute daily',
  stage: 'Just an idea',
};

export default function InputForm({ values, onChange, onSubmit, error }) {
  const [touched, setTouched] = useState({});

  const set = (key) => (e) => onChange({ ...values, [key]: e.target.value });
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));

  const errors = {
    businessName: !values.businessName.trim() ? 'Give your business a name.' : '',
    description:
      values.description.trim().length < 15 ? 'Describe your idea in at least 15 characters.' : '',
    targetCustomer: !values.targetCustomer.trim() ? 'Who is this for?' : '',
    stage: !values.stage ? 'Pick your current stage.' : '',
  };
  const valid = Object.values(errors).every((e) => !e);
  const remaining = DESC_MAX - values.description.length;

  function submit(e) {
    e.preventDefault();
    if (!valid) {
      setTouched({ businessName: true, description: true, targetCustomer: true, stage: true });
      return;
    }
    onSubmit({
      businessName: values.businessName.trim(),
      description: values.description.trim(),
      targetCustomer: values.targetCustomer.trim(),
      stage: values.stage,
    });
  }

  const showErr = (k) => touched[k] && errors[k];

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <div className="form-head">
        <div>
          <h1 className="form-title">Describe your idea</h1>
          <p className="muted">Four fields. Be specific — the sharper the input, the sharper the analysis.</p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(EXAMPLE)}>
          Try an example
        </button>
      </div>

      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}

      <div className="field">
        <label htmlFor="businessName">Business name</label>
        <input
          id="businessName"
          type="text"
          maxLength={60}
          placeholder="e.g. CampusRide"
          value={values.businessName}
          onChange={set('businessName')}
          onBlur={blur('businessName')}
          aria-invalid={!!showErr('businessName')}
          autoComplete="off"
        />
        {showErr('businessName') && <span className="field-err">{errors.businessName}</span>}
      </div>

      <div className="field">
        <label htmlFor="description">Describe your idea</label>
        <textarea
          id="description"
          rows={5}
          maxLength={DESC_MAX}
          placeholder="What does it do, for whom, and why now?"
          value={values.description}
          onChange={set('description')}
          onBlur={blur('description')}
          aria-invalid={!!showErr('description')}
          aria-describedby="desc-count"
        />
        <div className="field-foot">
          {showErr('description') ? <span className="field-err">{errors.description}</span> : <span />}
          <span id="desc-count" className={`counter ${remaining < 30 ? 'warn' : ''}`}>
            {values.description.length}/{DESC_MAX}
          </span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="targetCustomer">Who is your target customer?</label>
        <input
          id="targetCustomer"
          type="text"
          maxLength={150}
          placeholder="e.g. University students in Lagos who commute daily"
          value={values.targetCustomer}
          onChange={set('targetCustomer')}
          onBlur={blur('targetCustomer')}
          aria-invalid={!!showErr('targetCustomer')}
          autoComplete="off"
        />
        {showErr('targetCustomer') && <span className="field-err">{errors.targetCustomer}</span>}
      </div>

      <div className="field">
        <label htmlFor="stage">What stage are you at?</label>
        <select
          id="stage"
          value={values.stage}
          onChange={set('stage')}
          onBlur={blur('stage')}
          aria-invalid={!!showErr('stage')}
        >
          <option value="" disabled>
            Select a stage
          </option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {showErr('stage') && <span className="field-err">{errors.stage}</span>}
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block">
        Run Analysis →
      </button>
    </form>
  );
}
