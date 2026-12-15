import { useEffect, useMemo, useState } from 'react';
import { EyeIcon, PlusIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/button';
import { Pagination } from '../../components/ui/pagination';
import DataTable from '../../components/table/data-table';
import { useCrews } from '../../hooks/use-crews';
import { useSeasons } from '../../hooks/use-seasons';
import { ErrorMessage } from '../../components/ui/error';
import { Link, useNavigate } from 'react-router';
import { TabTitle } from '../../components/table/table-title';

const GENDER_BADGE = {
  MALE: 'is-info is-light',
  FEMALE: 'is-link is-light',
};

export function CrewList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [seasonId, setSeasonId] = useState('');
  const [page, setPage] = useState(1);

  const { crews, meta, loading, error, fetchCrews } = useCrews();
  const { seasons } = useSeasons({
    limit: 100,
    sortBy: 'start_date',
    sortOrder: 'DESC',
  });

  const queryParams = useMemo(() => {
    const params = {
      page,
      limit: 10,
    };
    if (search.trim()) params.search = search.trim();
    if (seasonId) params.season_id = Number(seasonId);
    return params;
  }, [page, search, seasonId]);

  useEffect(() => {
    fetchCrews(queryParams).catch(() => {});
  }, [fetchCrews, queryParams]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleSeasonChange = (value) => {
    setSeasonId(value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setSeasonId('');
    setPage(1);
  };

  const columns = useMemo(() => [
    {
      key: 'club_id', label: '#', width: '4.5rem',
      render: (row) => (
        <span className="has-text-weight-semibold has-text-dark">{row.club_id}</span>
      ),
    },
    {
      key: 'club', label: 'Club',
      render: (row) => (
        <span className="has-text-weight-semibold has-text-link-dark">
          {row.club}
        </span>
      ),
    },
    {
      key: 'ship', label: 'Ship',
      render: (row) => (
        <span className="has-text-dark">{row.ship || '—'}</span>
      ),
    },
    {
      key: 'skipper', label: 'Skipper',
      render: (row) => (
        <div className="is-flex is-align-items-center" style={{ gap: '0.45rem' }}>
          <span className="has-text-dark">{row.skipper || '—'}</span>
          {row.gender && (
            <span className={`tag is-rounded is-light ${GENDER_BADGE[row.gender] || 'is-light'}`}>
              {row.gender}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'season', label: 'Season',
      render: (row) => row.season || `Season #${row.season_id}`,
    },
    {
      key: 'membersCount', label: 'Members', width: '6.5rem',
      render: (row) => (
        <span className="tag is-rounded is-light has-text-weight-semibold">
          {row.membersCount ?? 0}
        </span>
      ),
    },
    {
      key: 'sponsorsCount', label: 'Sponsors', width: '6.5rem',
      render: (row) => (
        <span className="tag is-rounded is-light has-text-weight-semibold">
          {row.sponsorsCount ?? 0}
        </span>
      ),
    },
    {
      key: 'actions', label: 'Actions', align: 'right', width: '8.5rem',
      render: (row) => {
        const query = row.season_id ? `?season_id=${row.season_id}` : '';
        return (
          <Button
            variant="secondary"
            size="is-small"
            icon={EyeIcon}
            onClick={() => navigate(`/crews/${row.club_id}${query}`)}
          >
            View
          </Button>
        );
      },
    },
  ], [navigate]);

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <div className="level mb-5">
          <TabTitle
            badgeText='Race Rosters'
            title='Crews' 
            subtitle='Participating clubs, skippers, ships, crew members, and season sponsors.'
          />

          <div className="level-right">
            <Link to="/crews/new" className="button is-link">
              <span className="icon is-small">
                <PlusIcon />
              </span>
              <span>New Crew</span>
            </Link>
          </div>
        </div>

        <div className="box has-background-white mb-4">
          <div className="columns is-multiline is-vcentered">
            <div className="column is-6">
              <label className="label is-small has-text-link-dark">Search</label>
              <input
                type="text"
                className="input is-small"
                placeholder="Search by club, ship, or skipper name..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>

            <div className="column is-6">
              <label className="label is-small has-text-link-dark">Season</label>
              <div className="field is-grouped">
                <div className="control is-expanded">
                  <div className="select is-small is-fullwidth">
                    <select
                      value={seasonId}
                      onChange={(e) => handleSeasonChange(e.target.value)}
                    >
                      <option value="">All Seasons</option>
                      {seasons.map((s) => (
                        <option key={s.season_id} value={s.season_id}>
                          {s.season_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="control">
                  <Button
                    type="button"
                    variant="secondary"
                    size="is-small"
                    onClick={handleResetFilters}
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && <ErrorMessage text={error} />}

        <div className="box has-background-info has-text-dark p-2 mb-5">
          <DataTable
            columns={columns}
            rows={crews}
            getRowKey={(row) => `${row.season_id}-${row.club_id}-${row.ship_id ?? 'none'}`}
            loading={loading}
            emptyMessage="No crews match the selected filters."
          />

          <Pagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            count={meta?.count ?? crews.length}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      </div>
    </section>
  );
}

export default CrewList;
