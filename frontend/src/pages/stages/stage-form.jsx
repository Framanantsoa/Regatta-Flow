import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { CheckIcon } from '@heroicons/react/24/outline';
import { BackButton, Button } from '../../components/ui/button';
import { useStages } from '../../hooks/use-stages';
import { useSeasons } from '../../hooks/use-seasons';
import { usePorts } from '../../hooks/use-ports';
import {
  datetimeLocalToOffsetString,
  getBrowserTimezoneOffset,
  toDatetimeLocalValue,
} from '../../utils/stageDate';
import { ErrorMessage } from '../../components/ui/error';
import FormSelect from '../../components/form/form-select';
import FormInput from '../../components/form/form-input';

const INITIAL_FORM = {
  stage_name: '',
  scheduled_at: '',
  stage_type: 'HEAT',
  starting_port: '',
  finishing_port: '',
  season_id: '',
};

const STAGE_TYPE_OPTIONS = [
  { value: 'HEAT', label: 'HEAT' },
  { value: 'SEMIFINAL', label: 'SEMIFINAL' },
  { value: 'FINAL', label: 'FINAL' },
];

export function StageForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();

  const rawFrom = location.state?.from;
  const listFrom =
    typeof rawFrom === 'string' && rawFrom.startsWith('/stages')
      ? rawFrom
      : '/stages';

  const backTarget = isEdit ? `/stages/${id}` : '/stages';
  const navState =
    isEdit && listFrom !== '/stages' ? { from: listFrom } : undefined;

  const {
    stage,
    submitting,
    error,
    fieldErrors,
    fetchStageById,
    createStage,
    updateStage,
  } = useStages();
  const { seasons } = useSeasons();
  const { ports } = usePorts();

  const [form, setForm] = useState(INITIAL_FORM);
  const [localError, setLocalError] = useState('');
  const timezoneOffset = getBrowserTimezoneOffset();

  useEffect(() => {
    if (isEdit && id) {
      fetchStageById(id).catch(() => {});
    }
  }, [id, isEdit, fetchStageById]);

  useEffect(() => {
    if (isEdit && stage) {
      setForm({
        stage_name: stage.stage_name ?? '',
        scheduled_at: toDatetimeLocalValue(stage.scheduled_at),
        stage_type: stage.stage_type ?? 'HEAT',
        starting_port: String(stage.starting_port_id ?? stage.starting_port ?? ''),
        finishing_port: String(stage.finishing_port_id ?? stage.finishing_port ?? ''),
        season_id: String(stage.season_id ?? ''),
      });
    }
  }, [isEdit, stage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalError('');
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (form.starting_port && form.finishing_port && form.starting_port === form.finishing_port) {
      setLocalError('Departure and arrival ports must be different.');
      return;
    }

    const payload = {
      stage_name: form.stage_name.trim(),
      scheduled_at: datetimeLocalToOffsetString(form.scheduled_at, timezoneOffset),
      timezone_offset: timezoneOffset,
      stage_type: form.stage_type,
      starting_port: Number(form.starting_port),
      finishing_port: Number(form.finishing_port),
      season_id: Number(form.season_id),
    };

    const detailState =
      listFrom !== '/stages' ? { state: { from: listFrom } } : undefined;

    try {
      if (isEdit) {
        await updateStage(id, payload);
        navigate(`/stages/${id}`, detailState);
      } else {
        const created = await createStage(payload);
        navigate(`/stages/${created.stage_id}`, detailState);
      }
    } catch { }
  };

  const seasonOptions = seasons.map((s) => ({
    value: s.season_id,
    label: `${s.season_name} (${s.status})`,
  }));

  const portOptions = ports.map((p) => ({
    value: p.port_id,
    label: p.port_name,
  }));

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <div className="columns is-centered">
          <div className="column is-11-tablet is-10-desktop is-9-widescreen">
            <BackButton
              to={backTarget}
              state={navState}
              backLabel={isEdit ? 'Back to Stage Details' : 'Back to Stages'}
            />

            <div className="mb-5">
              <span className="tag is-info is-light is-rounded has-text-weight-semibold mb-2">
                Race Schedule
              </span>
              <h1 className="title is-3 has-text-info mb-1">
                {isEdit ? `Edit Stage #${id}` : 'Create New Stage'}
              </h1>
              <p className="has-text-grey">
                Browser timezone ({timezoneOffset}) is attached automatically.
              </p>
            </div>

            {(error || localError) && (
              <ErrorMessage text={localError || error} />
            )}

            <form onSubmit={handleSubmit} className="box has-background-white">
              <div className="columns is-multiline">
                <div className="column is-two-thirds-tablet">
                  <FormInput
                    id="stage_name"
                    name="stage_name"
                    label="Stage Name"
                    placeholder="Opening Heat"
                    value={form.stage_name}
                    onChange={handleChange}
                    error={fieldErrors.stage_name}
                    disabled={submitting}
                    required
                  />
                </div>

                <div className="column is-one-third-tablet">
                  <FormInput
                    id="scheduled_at"
                    name="scheduled_at"
                    label="Scheduled Date & Time"
                    type="datetime-local"
                    value={form.scheduled_at}
                    onChange={handleChange}
                    error={fieldErrors.scheduled_at}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              <div className="columns">
                <div className="column is-half">
                  <FormSelect
                    id="season_id"
                    name="season_id"
                    label="Season"
                    placeholder="Select a season"
                    value={String(form.season_id ?? '')}
                    onChange={handleChange}
                    options={seasonOptions}
                    error={fieldErrors.season_id}
                    disabled={submitting}
                    required
                  />
                </div>

                <div className="column is-half">
                  <FormSelect
                    id="stage_type"
                    name="stage_type"
                    label="Stage Type"
                    value={form.stage_type}
                    onChange={handleChange}
                    options={STAGE_TYPE_OPTIONS}
                    disabled={submitting}
                    error={fieldErrors.stage_type}
                    required
                  />
                </div>
              </div>

              <div className="columns">
                <div className="column is-half">
                  <FormSelect
                    id="starting_port"
                    name="starting_port"
                    label="Starting Port"
                    placeholder="Select starting port"
                    value={form.starting_port}
                    onChange={handleChange}
                    options={portOptions}
                    error={fieldErrors.starting_port}
                    disabled={submitting}
                    required
                  />
                </div>

                <div className="column is-half">
                  <FormSelect
                    id="finishing_port"
                    name="finishing_port"
                    label="Finishing Port"
                    placeholder="Select finishing port"
                    value={form.finishing_port}
                    onChange={handleChange}
                    options={portOptions}
                    error={fieldErrors.finishing_port}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              <div className="field is-grouped is-justify-content-flex-end mt-5">
                <div className="control">
                  <Link to={backTarget} state={navState} className="button is-light">
                    Cancel
                  </Link>
                </div>
                <div className="control">
                  <Button
                    type="submit"
                    variant="primary"
                    icon={CheckIcon}
                    loading={submitting}
                  >
                    {isEdit ? 'Save Changes' : 'Create Stage'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default StageForm;
