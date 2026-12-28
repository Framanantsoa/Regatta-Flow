import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';
import { PencilSquareIcon } from '@heroicons/react/24/outline';
import { BackButton } from '../../components/ui/button';
import { DetailField } from '../../components/ui/detail-field';
import { ErrorMessage } from '../../components/ui/error';
import DataTable from '../../components/table/data-table';
import { useCrews } from '../../hooks/use-crews';
import { formatShortMonthEnGB } from '../../utils/stageDate';
import { DetailHeader } from '../../components/ui/detail-header';
import { DetailSubtitle } from '../../components/ui/detail-subtitle';
import { DetailSectionSeparator } from '../../components/ui/detail-separator';

const GENDER_BADGE = {
  MALE: 'is-info is-light',
  FEMALE: 'is-link is-light',
};

function formatMoney(value) {
  if (value === null || value === undefined || value === '') return '—';
  const numeric = Number(value);
  return Number.isNaN(numeric)
    ? String(value)
    : numeric.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function CrewDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const seasonId = searchParams.get('season_id');
  const { crew, loading, error, fetchCrewById } = useCrews();

  const rawFrom = location.state?.from;
  const backTo =
    typeof rawFrom === 'string' && rawFrom.startsWith('/crews')
      ? rawFrom
      : '/crews';

  useEffect(() => {
    if (!id) return;
    const params = seasonId ? { season_id: Number(seasonId) } : {};
    fetchCrewById(id, params).catch(() => {});
  }, [id, seasonId, fetchCrewById]);

  const memberColumns = useMemo(
    () => [
      {
        key: 'member_id',
        label: '#',
        width: '4.5rem',
        render: (member) => (
          <span className="has-text-weight-semibold has-text-dark">
            {member.member_id ?? '—'}
          </span>
        ),
      },
      {
        key: 'member_name',
        label: 'Member Name',
        render: (member) => (
          <span className="has-text-weight-semibold has-text-link-dark">
            {member.member_name}
          </span>
        ),
      },
      {
        key: 'member_birthday',
        label: 'Birthday',
        render: (member) => (
          <span className="has-text-dark">{formatShortMonthEnGB(member.member_birthday)}</span>
        ),
      },
      {
        key: 'gender',
        label: 'Gender',
        width: '8rem',
        render: (member) => (
          <span className={`tag is-rounded is-light ${GENDER_BADGE[member.gender] || 'is-light'}`}>
            {member.gender}
          </span>
        ),
      },
    ],
    []
  );

  const sponsorColumns = useMemo(
    () => [
      {
        key: 'sponsor_id',
        label: '#',
        width: '4.5rem',
        render: (sponsor) => (
          <span className="has-text-weight-semibold has-text-dark">
            {sponsor.sponsor_id ?? '—'}
          </span>
        ),
      },
      {
        key: 'sponsor_name',
        label: 'Sponsor Name',
        render: (sponsor) => (
          <span className="has-text-weight-semibold has-text-link-dark">
            {sponsor.sponsor_name}
          </span>
        ),
      },
      {
        key: 'gender',
        label: 'Gender',
        width: '8rem',
        render: (sponsor) =>
          sponsor.gender ? (
            <span className={`tag is-rounded is-light ${GENDER_BADGE[sponsor.gender] || 'is-light'}`}>
              {sponsor.gender}
            </span>
          ) : (
            <span className="has-text-dark">—</span>
          ),
      },
      {
        key: 'spent_money',
        label: 'Contribution',
        align: 'right',
        width: '11rem',
        render: (sponsor) => (
          <span className="has-text-weight-semibold has-text-dark">
            {formatMoney(sponsor.spent_money)}
          </span>
        ),
      },
    ],
    []
  );

  const editState = backTo !== '/crews' ? { state: { from: backTo } } : undefined;

  const effectiveSeasonId = seasonId || crew?.season_id;
  const editQuery = effectiveSeasonId ? `?season_id=${effectiveSeasonId}` : '';

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <BackButton to={backTo} backLabel="Back to Crews" />

        {error && <ErrorMessage text={error} />}

        {loading ? (
          <div className="box has-background-white-ter has-text-grey">
            Loading crew details...
          </div>
        ) : !crew ? (
          <div className="notification is-warning is-light">
            Crew not found.
          </div>
        ) : (
          <div className="box has-background-white">
            <DetailHeader
              badge={crew.season || `Season #${crew.season_id}`}
              title={crew.club}
              subtitle={`Club #${crew.club_id} • ${crew.ship || '—'}`}
              actions={
                <div className="buttons">
                  <Link
                    to={`/crews/${crew.club_id}/edit${editQuery}`}
                    state={editState?.state}
                    className="button is-info is-light"
                  >
                    <span className="icon is-small">
                      <PencilSquareIcon />
                    </span>
                    <span>Edit</span>
                  </Link>
                </div>
              }
            />

            {/* Skipper Information */}
            <div className="mb-5">
              <DetailSubtitle label='Skipper Information' />

              <div className="columns is-multiline">
                <DetailField label="Skipper Name" value={crew.skipper || '—'} />
                <DetailField
                  label="Gender"
                  value={
                    crew.gender ? (
                      <span className={`tag is-rounded has-text-weight-semibold ${GENDER_BADGE[crew.gender] || 'is-light'}`}>
                        {crew.gender}
                      </span>
                    ) : (
                      '—'
                    )
                  }
                />
                <DetailField label="Birthday" value={formatShortMonthEnGB(crew.birthday)} />
              </div>
            </div>

            <DetailSectionSeparator />

            {/* Ship Information */}
            <div className="mb-5">
              <DetailSubtitle label='Boat Information' />

              <div className="columns is-multiline">
                <DetailField label="Boat Name" value={crew.ship || '—'} />
                <DetailField label="Category" value={crew.shipCategory || '—'} />
                <DetailField
                  label="Boat Size"
                  value={crew.shipSize ? `${crew.shipSize} m` : '—'}
                />
              </div>
            </div>

            <DetailSectionSeparator />

            {/* Club Members */}
            <div className="mb-5">
              <DetailSubtitle label={`Crew Members (${crew.members?.length ?? 0})`} />
              
              <div className="box has-background-info has-text-dark p-2">
                <DataTable
                  columns={memberColumns}
                  rows={crew.members ?? []}
                  getRowKey={(member, idx) => member.member_id ?? `${member.member_name}-${idx}`}
                  loading={false}
                  emptyMessage="No crew members recorded."
                />
              </div>
            </div>

            <DetailSectionSeparator />

            {/* Sponsors */}
            <div>
              <DetailSubtitle label={`Season Sponsors (${crew.sponsors?.length ?? 0})`} />

              <div className="box has-background-info has-text-dark p-2">
                <DataTable
                  columns={sponsorColumns}
                  rows={crew.sponsors ?? []}
                  getRowKey={(sponsor, idx) =>
                    sponsor.ship_sponsor_id ?? sponsor.sponsor_id ?? `${sponsor.sponsor_name}-${idx}`
                  }
                  loading={false}
                  emptyMessage="No sponsors recorded for this season."
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default CrewDetail;
