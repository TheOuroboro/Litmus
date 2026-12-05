import { useState, type ChangeEvent, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Hammer, Lightbulb, Rocket, Wand2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AnalysisInput, Stage } from '../../../shared/types';

export interface FormValues {
  businessName: string;
  description: string;
  targetCustomer: string;
  stage: Stage | '';
}

type Field = keyof FormValues;

const DESC_MAX = 300;

const STAGE_OPTIONS: { value: Stage; icon: LucideIcon; hint: string }[] = [
  { value: 'Just an idea', icon: Lightbulb, hint: 'Nothing built yet' },
  { value: 'Building MVP', icon: Hammer, hint: 'Working on a first version' },
  { value: 'Already launched', icon: Rocket, hint: 'Live with users' },
];

const EXAMPLE: FormValues = {
  businessName: 'CampusRide',
  description:
    'An app that lets university students in Lagos book shared rides to and from campus at fixed, cheap prices, with verified student drivers.',
  targetCustomer: 'University students in Lagos who commute daily',
  stage: 'Just an idea',
};

interface Props {
  values: FormValues;
  onChange: (v: FormValues) => void;
  onSubmit: (v: AnalysisInput) => void;
  error?: string;
}

export default function InputForm({ values, onChange, onSubmit, error }: Props) {
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});

  const set = (key: Field) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...values, [key]: e.target.value });
  const blur = (key: Field) => () => setTouched((t) => ({ ...t, [key]: true }));

  const errors: Record<Field, string> = {
    businessName: values.businessName.trim() ? '' : 'Give your business a name.',
    description: values.description.trim().length >= 15 ? '' : 'Describe your idea in at least 15 characters.',
    targetCustomer: values.targetCustomer.trim() ? '' : 'Tell us who this is for.',
    stage: values.stage ? '' : 'Pick the stage you are at.',
  };
  const valid = Object.values(errors).every((e) => !e);
  const showErr = (k: Field) => (touched[k] ? errors[k] : '');
  const count = values.description.length;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || !values.stage) {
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

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <div className="form-head">
        <h1>Tell us about your idea</h1>
        <p>Four fields. The sharper your answers, the sharper the analysis.</p>
        <button type="button" className="btn btn-soft btn-sm" onClick={() => onChange(EXAMPLE)}>
          <Wand2 size={16} /> Fill with an example
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} /> {error}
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
        <FieldError msg={showErr('businessName')} />
      </div>

      <div className="field">
        <label htmlFor="description">What is the idea?</label>
        <textarea
          id="description"
          rows={4}
          maxLength={DESC_MAX}
          placeholder="What does it do, who is it for, and why now?"
          value={values.description}
          onChange={set('description')}
          onBlur={blur('description')}
          aria-invalid={!!showErr('description')}
          aria-describedby="desc-count"
        />
        <div className="field-foot">
          <FieldError msg={showErr('description')} />
          <span id="desc-count" className={`counter ${DESC_MAX - count < 30 ? 'is-warn' : ''}`}>
            {count}/{DESC_MAX}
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
        <FieldError msg={showErr('targetCustomer')} />
      </div>

      <fieldset className="field">
        <legend>What stage are you at?</legend>
        <div className="stage-grid" role="radiogroup">
          {STAGE_OPTIONS.map(({ value, icon: Icon, hint }) => {
            const checked = values.stage === value;
            return (
              <label key={value} className={`stage-option ${checked ? 'is-checked' : ''}`}>
                <input
                  type="radio"
                  name="stage"
                  value={value}
                  checked={checked}
                  onChange={() => {
                    onChange({ ...values, stage: value });
                    setTouched((t) => ({ ...t, stage: true }));
                  }}
                />
                <span className="radio-dot" aria-hidden="true" />
                <span className="stage-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="stage-text">
                  <strong>{value}</strong>
                  <small>{hint}</small>
                </span>
              </label>
            );
          })}
        </div>
        <FieldError msg={showErr('stage')} />
      </fieldset>

      <button type="submit" className="btn btn-primary btn-lg btn-block">
        Run analysis <ArrowRight size={18} />
      </button>
      <p className="form-note">Free · No sign-up · Your idea is not stored</p>
    </form>
  );
}

function FieldError({ msg }: { msg: string }) {
  return msg ? <span className="field-err">{msg}</span> : <span />;
}
