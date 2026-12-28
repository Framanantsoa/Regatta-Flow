import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';
import axios from 'axios';
import { BackButton, Button } from '../../components/ui/button';
import { ErrorMessage } from '../../components/ui/error';
import { CrewStepOne } from '../../components/crews/crew-step-one';
import { CrewStepTwo } from '../../components/crews/crew-step-two';
import { useCrews } from '../../hooks/use-crews';
import { useSeasons } from '../../hooks/use-seasons';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
});

const STEP_ONE_FIELDS = new Set([
  'season_id',
  'skipper_name',
  'gender',
  'birthday',
  'club_name',
  'ship_name',
  'ship_size',
  'category_id',
]);

function makeRowKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const createEmptyMember = () => ({
  _key: makeRowKey(),
  member_id: null,
  isExisting: false,
  member_name: '',
  member_birthday: '',
  gender: 'MALE',
});

const createEmptySponsor = () => ({
  _key: makeRowKey(),
  sponsor_id: null,
  isExisting: false,
  sponsor_name: '',
  gender: '',
  spent_money: '',
});

const INITIAL_FORM = {
  season_id: '',
  skipper_id: null,
  isExistingSkipper: false,
  skipper_name: '',
  gender: 'MALE',
  birthday: '',
  club_id: null,
  club_name: '',
  ship_id: null,
  isExistingShip: false,
  ship_name: '',
  ship_size: '',
  category_id: '',
  members: [],
  sponsors: [],
};

export function CrewForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const urlSeasonId = searchParams.get('season_id') || '';
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const location = useLocation();
  const rawFrom = location.state?.from;
  const listFrom =
    typeof rawFrom === 'string' && rawFrom.startsWith('/crews')
      ? rawFrom
      : '/crews';

  const {
    crew,
    loading,
    submitting,
    error,
    fieldErrors,
    fetchCrewById,
    createCrew,
    updateCrew,
  } = useCrews();
  const { seasons } = useSeasons({ limit: 100, sortBy: 'start_date', sortOrder: 'DESC' });

  const [categories, setCategories] = useState([]);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    season_id: urlSeasonId,
  }));
  const [localError, setLocalError] = useState('');
  const [localFieldErrors, setLocalFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    api
      .get('/api/crews/ship-categories')
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data ?? [];
        setCategories(Array.isArray(list) ? list : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isEdit && id) {
      const params = urlSeasonId ? { season_id: Number(urlSeasonId) } : {};
      fetchCrewById(id, params).catch(() => {});
    }
  }, [id, isEdit, urlSeasonId, fetchCrewById]);

  useEffect(() => {
    if (!isEdit || !crew) return;

    const matchedCategory = categories.find(
      (c) =>
        String(c.category_id) === String(crew.category_id) ||
        c.category_name?.toLowerCase() === crew.shipCategory?.toLowerCase()
    );

    setForm({
      season_id: String(urlSeasonId || crew.season_id || ''),
      skipper_id: crew.skipper_id ?? null,
      isExistingSkipper: false,
      skipper_name: crew.skipper ?? crew.skipper_name ?? '',
      gender: crew.gender ?? 'MALE',
      birthday: crew.birthday ? String(crew.birthday).slice(0, 10) : '',
      club_id: crew.club_id ?? null,
      club_name: crew.club ?? crew.club_name ?? '',
      ship_id: crew.ship_id ?? null,
      isExistingShip: false,
      ship_name: crew.ship ?? crew.ship_name ?? '',
      ship_size:
        crew.shipSize !== null && crew.shipSize !== undefined
          ? String(crew.shipSize)
          : crew.ship_size !== null && crew.ship_size !== undefined
            ? String(crew.ship_size)
            : '',
      category_id: matchedCategory
        ? String(matchedCategory.category_id)
        : String(crew.category_id ?? ''),
      members: Array.isArray(crew.members)
        ? crew.members.map((m) => ({
            _key: makeRowKey(),
            member_id: m.member_id ?? null,
            isExisting: false,
            member_name: m.member_name ?? '',
            member_birthday: m.member_birthday
              ? String(m.member_birthday).slice(0, 10)
              : '',
            gender: m.gender ?? 'MALE',
          }))
        : [],
      sponsors: Array.isArray(crew.sponsors)
        ? crew.sponsors.map((s) => ({
            _key: makeRowKey(),
            sponsor_id: s.sponsor_id ?? null,
            isExisting: false,
            sponsor_name: s.sponsor_name ?? '',
            gender: s.gender ?? '',
            spent_money:
              s.spent_money !== null && s.spent_money !== undefined
                ? String(s.spent_money)
                : '',
          }))
        : [],
    });
  }, [isEdit, crew, categories, urlSeasonId]);

  useEffect(() => {
    const keys = Object.keys(fieldErrors || {});
    if (keys.some((k) => STEP_ONE_FIELDS.has(k))) {
      setStep(1);
    }
  }, [fieldErrors]);

  const mergedFieldErrors = useMemo(
    () => ({ ...fieldErrors, ...localFieldErrors }),
    [fieldErrors, localFieldErrors]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalError('');
    setLocalFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'skipper_name' ? { isExistingSkipper: false, skipper_id: null } : {}),
      ...(name === 'ship_name' ? { isExistingShip: false, ship_id: null } : {}),
      ...(name === 'club_name' ? { club_id: null } : {}),
    }));
  };

  const handleFieldValueChange = (name, value) => {
    setLocalError('');
    setLocalFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Auto-assign skipper name, birthday, and gender on selection
  const handleSelectSkipper = (item) => {
    setLocalError('');
    setLocalFieldErrors((prev) => ({
      ...prev,
      skipper_name: undefined,
      birthday: undefined,
      gender: undefined,
    }));
    setForm((prev) => ({
      ...prev,
      skipper_id: item.id ?? null,
      isExistingSkipper: true,
      skipper_name: item.name ?? '',
      birthday: item.birthday ? String(item.birthday).slice(0, 10) : prev.birthday,
      gender: item.gender ?? prev.gender ?? 'MALE',
    }));
  };

  // Auto-assign ship name, size, and category on selection
  const handleSelectShip = (item) => {
    setLocalError('');
    setLocalFieldErrors((prev) => ({
      ...prev,
      ship_name: undefined,
      ship_size: undefined,
      category_id: undefined,
    }));
    setForm((prev) => ({
      ...prev,
      ship_id: item.id ?? null,
      isExistingShip: true,
      ship_name: item.name ?? '',
      ship_size:
        item.ship_size !== '' && item.ship_size !== undefined && item.ship_size !== null
          ? String(item.ship_size)
          : prev.ship_size,
      category_id:
        item.category_id !== '' && item.category_id !== undefined && item.category_id !== null
          ? String(item.category_id)
          : prev.category_id,
    }));
  };

  // Members handlers
  const handleAddMember = () => {
    setForm((prev) => ({
      ...prev,
      members: [...prev.members, createEmptyMember()],
    }));
  };

  const handleRemoveMember = (index) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.filter((_, idx) => idx !== index),
    }));
  };

  const handleMemberChange = (index, field, value) => {
    setLocalError('');
    setLocalFieldErrors((prev) => ({
      ...prev,
      [`members[${index}].${field}`]: undefined,
    }));
    setForm((prev) => ({
      ...prev,
      members: prev.members.map((m, idx) =>
        idx === index
          ? {
              ...m,
              [field]: value,
              ...(field === 'member_name' ? { isExisting: false, member_id: null } : {}),
            }
          : m
      ),
    }));
  };

  // Auto-assign member name, birthday, and gender on selection
  const handleSelectMember = (index, item) => {
    setLocalError('');
    setLocalFieldErrors((prev) => ({
      ...prev,
      [`members[${index}].member_name`]: undefined,
      [`members[${index}].member_birthday`]: undefined,
      [`members[${index}].gender`]: undefined,
    }));
    setForm((prev) => ({
      ...prev,
      members: prev.members.map((m, idx) =>
        idx === index
          ? {
              ...m,
              member_id: item.id ?? null,
              isExisting: true,
              member_name: item.name ?? '',
              member_birthday: item.member_birthday
                ? String(item.member_birthday).slice(0, 10)
                : m.member_birthday ?? '',
              gender: item.gender ?? m.gender ?? 'MALE',
            }
          : m
      ),
    }));
  };

  // Sponsors handlers
  const handleAddSponsor = () => {
    setForm((prev) => ({
      ...prev,
      sponsors: [...prev.sponsors, createEmptySponsor()],
    }));
  };

  const handleRemoveSponsor = (index) => {
    setForm((prev) => ({
      ...prev,
      sponsors: prev.sponsors.filter((_, idx) => idx !== index),
    }));
  };

  const handleSponsorChange = (index, field, value) => {
    setLocalError('');
    setLocalFieldErrors((prev) => ({
      ...prev,
      [`sponsors[${index}].${field}`]: undefined,
    }));
    setForm((prev) => ({
      ...prev,
      sponsors: prev.sponsors.map((s, idx) =>
        idx === index
          ? {
              ...s,
              [field]: value,
              ...(field === 'sponsor_name' ? { isExisting: false, sponsor_id: null } : {}),
            }
          : s
      ),
    }));
  };

  // Auto-assign sponsor name and gender on selection (spent_money remains user-entered per season)
  const handleSelectSponsor = (index, item) => {
    setLocalError('');
    setLocalFieldErrors((prev) => ({
      ...prev,
      [`sponsors[${index}].sponsor_name`]: undefined,
      [`sponsors[${index}].gender`]: undefined,
    }));
    setForm((prev) => ({
      ...prev,
      sponsors: prev.sponsors.map((s, idx) =>
        idx === index
          ? {
              ...s,
              sponsor_id: item.id ?? null,
              isExisting: true,
              sponsor_name: item.name ?? '',
              gender: item.gender ?? s.gender ?? '',
            }
          : s
      ),
    }));
  };

  const validateStepOne = () => {
    const errs = {};
    if (!form.season_id) errs.season_id = 'Season is required.';
    if (!form.skipper_name.trim()) errs.skipper_name = 'Skipper name is required.';
    if (!form.gender) errs.gender = 'Skipper gender is required.';
    if (!form.club_name.trim()) errs.club_name = 'Club name is required.';
    if (!form.ship_name.trim()) errs.ship_name = 'Ship name is required.';
    if (!form.category_id) errs.category_id = 'Ship category is required.';

    setLocalFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setLocalError('Please complete all required fields in Step 1 before continuing.');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    setLocalError('');
    if (validateStepOne()) {
      setStep(2);
    }
  };

  const buildPayload = () => {
    const parsedShipSize =
      String(form.ship_size ?? '').trim() === '' ? null : Number(form.ship_size);
    const parsedCategoryId =
      String(form.category_id ?? '').trim() === '' ? null : Number(form.category_id);

    const payload = {
      season_id: Number(form.season_id),
      skipper_name: form.skipper_name.trim(),
      gender: form.gender,
      birthday: form.birthday || null,
      club_name: form.club_name.trim(),
      ship_name: form.ship_name.trim(),
      ship_size: Number.isNaN(parsedShipSize) ? null : parsedShipSize,
      category_id:
        parsedCategoryId !== null && !Number.isNaN(parsedCategoryId)
          ? parsedCategoryId
          : null,
      members: form.members.map((m) => ({
        member_name: m.member_name.trim(),
        member_birthday: m.member_birthday || null,
        gender: m.gender,
      })),
      sponsors: form.sponsors.map((s) => {
        const parsedMoney =
          String(s.spent_money ?? '').trim() === '' ? null : Number(s.spent_money);
        return {
          sponsor_name: s.sponsor_name.trim(),
          gender: s.gender || null,
          spent_money: Number.isNaN(parsedMoney) ? null : parsedMoney,
        };
      }),
    };

    if (isEdit && urlSeasonId) {
      payload.previous_season_id = Number(urlSeasonId);
    }

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setLocalFieldErrors({});

    if (!validateStepOne()) {
      setStep(1);
      return;
    }

    const payload = buildPayload();
    const detailState = listFrom !== '/crews' ? { state: { from: listFrom } } : undefined;

    try {
      if (isEdit) {
        const updated = await updateCrew(id, payload);
        const targetId = updated?.club_id || id;
        const targetSeason = updated?.season_id || payload.season_id;
        navigate(`/crews/${targetId}?season_id=${targetSeason}`, detailState);
      } else {
        const created = await createCrew(payload);
        const targetId = created?.club_id;
        const targetSeason = created?.season_id || payload.season_id;
        navigate(
          targetId ? `/crews/${targetId}?season_id=${targetSeason}` : listFrom,
          detailState
        );
      }
    } catch {
      // Handled by useCrews error & fieldErrors
    }
  };

  const backTarget = isEdit
    ? `/crews/${id}${urlSeasonId ? `?season_id=${urlSeasonId}` : ''}`
    : '/crews';

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <div className="columns is-centered">
          <div className="column is-11-tablet is-10-desktop is-9-widescreen">
            <BackButton
              to={backTarget}
              state={isEdit && listFrom !== '/crews' ? { from: listFrom } : undefined}
              backLabel={isEdit ? 'Back to Crew Details' : 'Back to Crews'}
            />

            <div className="mb-5">
              <span className="tag is-info is-light is-rounded has-text-weight-semibold mb-2">
                {isEdit ? 'Crew Management' : 'Crew Registration'}
              </span>
              <h1 className="title is-3 has-text-info mb-1">
                {isEdit ? `Update Crew #${id}` : 'Register New Crew'}
              </h1>
              <p className="has-text-grey">
                {isEdit
                  ? 'Update season assignment, skipper, club, ship details, members, and sponsors.'
                  : 'Complete skipper, club, and ship registration, then assign members and sponsors.'}
              </p>
            </div>

            <div className="box has-background-white py-3 px-4 mb-4">
              <div className="columns is-mobile is-vcentered mb-0">
                <div className="column is-6">
                  <button
                    type="button"
                    className={`button is-fullwidth is-small ${
                      step === 1 ? 'is-link' : 'is-link is-light'
                    }`}
                    onClick={() => setStep(1)}
                  >
                    <span className="tag is-rounded is-white has-text-link has-text-weight-bold mr-2">
                      1
                    </span>
                    <span>Club & Ship</span>
                  </button>
                </div>
                <div className="column is-6">
                  <button
                    type="button"
                    className={`button is-fullwidth is-small ${
                      step === 2 ? 'is-link' : 'is-light'
                    }`}
                    onClick={handleNextStep}
                  >
                    <span className="tag is-rounded is-white has-text-link has-text-weight-bold mr-2">
                      2
                    </span>
                    <span>Sponsoring</span>
                  </button>
                </div>
              </div>
            </div>

            {(error || localError) && (
              <ErrorMessage text={localError || error} />
            )}

            {isEdit && loading ? (
              <div className="box has-background-white-ter has-text-grey">
                Loading crew data...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="box has-background-white">
                {step === 1 ? (
                  <CrewStepOne
                    form={form}
                    seasons={seasons}
                    categories={categories}
                    fieldErrors={mergedFieldErrors}
                    isSeasonLockedFromUrl={Boolean(urlSeasonId)}
                    onChange={handleChange}
                    onFieldValueChange={handleFieldValueChange}
                    onSelectSkipper={handleSelectSkipper}
                    onSelectShip={handleSelectShip}
                  />
                ) : (
                  <CrewStepTwo
                    members={form.members}
                    sponsors={form.sponsors}
                    fieldErrors={mergedFieldErrors}
                    onAddMember={handleAddMember}
                    onRemoveMember={handleRemoveMember}
                    onMemberChange={handleMemberChange}
                    onSelectMember={handleSelectMember}
                    onAddSponsor={handleAddSponsor}
                    onRemoveSponsor={handleRemoveSponsor}
                    onSponsorChange={handleSponsorChange}
                    onSelectSponsor={handleSelectSponsor}
                  />
                )}

                <div
                  className="level is-mobile mt-5 pt-4"
                  style={{ borderTop: '1px solid #edf2f7' }}
                >
                  <div className="level-left">
                    {step === 2 ? (
                      <Button
                        type="button"
                        variant="secondary"
                        icon={ArrowLeftIcon}
                        onClick={() => {
                          setLocalError('');
                          setStep(1);
                        }}
                      >
                        Previous
                      </Button>
                    ) : (
                      <Link to={backTarget} className="button is-light">
                        Cancel
                      </Link>
                    )}
                  </div>

                  <div className="level-right">
                    <div className="buttons">
                      {step === 2 && (
                        <Link to={backTarget} className="button is-light">
                          Cancel
                        </Link>
                      )}

                      {step === 1 ? (
                        <button
                          type="button"
                          className="button is-link"
                          onClick={handleNextStep}
                        >
                          <span>Next</span>
                          <span className="icon is-small ml-1">
                            <ArrowRightIcon />
                          </span>
                        </button>
                      ) : (
                        <Button
                          type="submit"
                          variant="primary"
                          icon={CheckIcon}
                          loading={submitting}
                        >
                          {isEdit ? 'Update Crew' : 'Create Crew'}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CrewForm;
