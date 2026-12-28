import AutocompleteInput from '../form/autocomplete-input';
import FormInput from '../form/form-input';
import FormSelect from '../form/form-select';

const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
];

export function CrewStepOne({
  form,
  seasons = [],
  categories = [],
  fieldErrors = {},
  isSeasonLockedFromUrl = false,
  onChange,
  onFieldValueChange,
  onSelectSkipper,
  onSelectShip,
}) {
  const seasonOptions = seasons.map((s) => ({
    value: String(s.season_id),
    label: `${s.season_name} (${s.status})`,
  }));

  const isExistingSkipper = Boolean(form.isExistingSkipper);
  const isExistingShip = Boolean(form.isExistingShip);

  return (
    <div>
      <div className="mb-4">
        <h2 className="title is-5 has-text-link-dark mb-1">
          Step 1 — Season, Skipper, Club & Ship
        </h2>
        <p className="has-text-grey is-size-7">
          Select an existing skipper, club, or ship from autocomplete to reuse their profile, or enter a new name.
        </p>
      </div>

      {/* Season */}
      <div className="columns">
        <div className="column is-half">
          <FormSelect
            id="season_id"
            name="season_id"
            label="Season"
            placeholder="Select a season"
            value={String(form.season_id ?? '')}
            onChange={onChange}
            options={seasonOptions}
            error={fieldErrors.season_id}
            disabled={isSeasonLockedFromUrl}
            required
          />
          {isSeasonLockedFromUrl && (
            <p className="help is-info">Pre-selected from URL season parameter.</p>
          )}
        </div>
      </div>

      <hr className="my-4" style={{ backgroundColor: '#edf2f7' }} />

      {/* Skipper Section */}
      <div className="is-flex is-align-items-center is-justify-content-space-between mb-3">
        <h3 className="title is-6 is-italic has-text-grey mb-0">Skipper Details</h3>
        {isExistingSkipper && (
          <span className="tag is-success is-light is-rounded has-text-weight-semibold">
            Existing skipper selected
          </span>
        )}
      </div>

      <div className="columns is-multiline">
        <div className={isExistingSkipper ? 'column is-12' : 'column is-5'}>
          <AutocompleteInput
            id="skipper_name"
            name="skipper_name"
            label="Skipper Name"
            placeholder="e.g. Patricia Lalao"
            lookupEndpoint="/api/crews/lookup/skipper"
            value={form.skipper_name}
            onChange={onChange}
            onSelectSuggestion={onSelectSkipper}
            error={fieldErrors.skipper_name}
            required
          />
        </div>

        {!isExistingSkipper && (
          <>
            <div className="column is-3">
              <FormInput
                id="birthday"
                name="birthday"
                label="Birthday"
                type="date"
                value={form.birthday}
                onChange={onChange}
                error={fieldErrors.birthday}
              />
            </div>

            <div className="column is-4">
              <FormInput
                id="gender"
                name="gender"
                label="Gender"
                type="radio"
                value={form.gender}
                options={GENDER_OPTIONS}
                onChange={(e) => onFieldValueChange('gender', e.target.value)}
                error={fieldErrors.gender}
                required
              />
            </div>
          </>
        )}
      </div>

      <hr className="my-4" style={{ backgroundColor: '#edf2f7' }} />

      {/* Club & Ship Section */}
      <div className="is-flex is-align-items-center is-justify-content-space-between mb-3">
        <h3 className="title is-6 is-italic has-text-grey mb-0">Club & Ship Registration</h3>
        {isExistingShip && (
          <span className="tag is-success is-light is-rounded has-text-weight-semibold">
            Existing ship selected
          </span>
        )}
      </div>

      <div className="columns is-multiline">
        <div className="column is-6">
          <AutocompleteInput
            id="club_name"
            name="club_name"
            label="Club Name"
            placeholder="e.g. Nosy Be Sailing Club"
            lookupEndpoint="/api/crews/lookup/club"
            value={form.club_name}
            onChange={onChange}
            error={fieldErrors.club_name}
            required
          />
        </div>

        <div className="column is-6">
          <AutocompleteInput
            id="ship_name"
            name="ship_name"
            label="Ship Name"
            placeholder="e.g. Lakana Spirit"
            lookupEndpoint="/api/crews/lookup/ship"
            value={form.ship_name}
            onChange={onChange}
            onSelectSuggestion={onSelectShip}
            error={fieldErrors.ship_name}
            required
          />
        </div>

        {!isExistingShip && (
          <>
            <div className="column is-4">
              <FormInput
                id="ship_size"
                name="ship_size"
                label="Ship Size (m — optional)"
                type="number"
                step="0.01"
                min="0"
                placeholder="Leave empty if unknown"
                value={form.ship_size ?? null}
                onChange={onChange}
                error={fieldErrors.ship_size}
              />
            </div>

            <div className="column is-8">
              <div className="field">
                <label className="label is-size-7 has-text-weight-semibold has-text-grey-darker mb-1">
                  Ship Category <span className="has-text-danger">*</span>
                </label>
                <div className="columns is-multiline is-mobile mt-1">
                  {categories.map((cat) => {
                    const catId = String(cat.category_id);
                    const selected = String(form.category_id) === catId;
                    return (
                      <div key={cat.category_id} className="column is-6-mobile is-4-tablet py-1">
                        <label
                          className={`box py-2 px-3 is-clickable is-flex is-align-items-center ${
                            selected ? 'has-background-link-light' : 'has-background-white-bis'
                          }`}
                          style={{
                            border: selected ? '1px solid #485fc7' : '1px solid #e2e8f0',
                            borderRadius: '10px',
                          }}
                        >
                          <input
                            type="radio"
                            name="category_id"
                            value={catId}
                            checked={selected}
                            onChange={() => onFieldValueChange('category_id', catId)}
                            className="mr-2"
                          />
                          <span className="has-text-weight-semibold is-size-7 has-text-dark">
                            {cat.category_name}
                          </span>
                        </label>
                      </div>
                    );
                  })}
                </div>
                {fieldErrors.category_id && (
                  <p className="help is-danger mt-1">{fieldErrors.category_id}</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CrewStepOne;
